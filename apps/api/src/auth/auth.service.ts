import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto, RefreshTokenDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto } from './dto/auth.dto';
import { JwtPayload, TokenPair, AuthResponse } from './types/auth.types';
export type { JwtPayload };

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validate(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.isBanned) throw new UnauthorizedException('Account is suspended');
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    return user;
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email already registered');

    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      password: hash,
      name: dto.name,
      role: Role.MEMBER,
    });

    await this.prisma.userProfile.create({
      data: { userId: user.id },
    });

    await this.prisma.notificationPreference.create({
      data: { userId: user.id },
    });

    return this.generateTokens(user);
  }

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string): Promise<AuthResponse> {
    const user = await this.validate(dto.email, dto.password);

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: crypto.randomBytes(32).toString('hex'),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress,
        userAgent,
      },
    });

    return this.generateTokens(user, session.id);
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthResponse> {
    const payload = this.jwtService.verify<JwtPayload>(dto.refreshToken, {
      secret: process.env.JWT_SECRET || 'change-me',
    });

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    const refreshToken = await this.prisma.refreshToken.findUnique({
      where: { id: payload.sub },
      include: { user: true },
    });

    if (!refreshToken || refreshToken.revokedAt) {
      throw new UnauthorizedException('Refresh token revoked or not found');
    }

    if (refreshToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const tokenMatches = await bcrypt.compare(dto.refreshToken, refreshToken.tokenHash);
    if (!tokenMatches) {
      await this.revokeAllUserSessions(refreshToken.userId);
      throw new UnauthorizedException('Refresh token reuse detected - all sessions revoked');
    }

    await this.prisma.refreshToken.update({
      where: { id: refreshToken.id },
      data: { revokedAt: new Date() },
    });

    return this.generateTokens(refreshToken.user, refreshToken.userId);
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      try {
        const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
          secret: process.env.JWT_SECRET || 'change-me',
        });
        await this.prisma.refreshToken.updateMany({
          where: { id: payload.sub, userId },
          data: { revokedAt: new Date() },
        });
      } catch {
        // Token already invalid
      }
    }

    await this.prisma.session.updateMany({
      where: { userId },
      data: { expiresAt: new Date() },
    });

    return { message: 'Logged out successfully' };
  }

  async logoutAll(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await this.prisma.session.updateMany({
      where: { userId },
      data: { expiresAt: new Date() },
    });

    return { message: 'All sessions revoked' };
  }

  async me(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    const { password, ...rest } = user;
    return rest;
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) return { message: 'If an account exists, a reset link has been sent' };

    const tokenHash = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(tokenHash, 10);

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashedToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    return { message: 'If an account exists, a reset link has been sent', resetToken: tokenHash };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const resetToken = await this.prisma.passwordResetToken.findFirst({
      where: { tokenHash: dto.token, usedAt: null },
      include: { user: true },
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hash = await bcrypt.hash(dto.password, 10);
    await this.prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hash },
    });

    await this.prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    });

    await this.prisma.session.updateMany({
      where: { userId: resetToken.userId },
      data: { expiresAt: new Date() },
    });

    await this.prisma.refreshToken.updateMany({
      where: { userId: resetToken.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return { message: 'Password reset successfully' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const valid = await bcrypt.compare(dto.oldPassword, user.password);
    if (!valid) throw new UnauthorizedException('Current password is incorrect');

    const hash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hash },
    });

    await this.prisma.session.updateMany({
      where: { userId },
      data: { expiresAt: new Date() },
    });

    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return { message: 'Password changed successfully' };
  }

  private async generateTokens(user: any, sessionId?: string): Promise<AuthResponse> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      role: user.role,
      type: 'access',
      sessionId,
    };
    const accessToken = this.jwtService.sign(accessPayload, {
      secret: process.env.JWT_SECRET || 'change-me',
      expiresIn: ACCESS_TOKEN_TTL,
    });

    const refreshTokenRaw = crypto.randomBytes(32).toString('base64url');
    const refreshTokenHash = await bcrypt.hash(refreshTokenRaw, 10);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id, role: user.role, type: 'refresh' },
      { secret: process.env.JWT_SECRET || 'change-me', expiresIn: REFRESH_TOKEN_TTL },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
    };
  }

  private async revokeAllUserSessions(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.prisma.session.updateMany({
      where: { userId },
      data: { expiresAt: new Date() },
    });
  }
}
