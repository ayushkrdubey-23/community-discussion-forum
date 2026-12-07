import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByIdWithProfile(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { profile: true, notificationPreference: true },
    });
  }

  async create(data: { email: string; password: string; name?: string; role: Role }) {
    return this.prisma.user.create({ data });
  }

  async list() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, name: true, avatarUrl: true, role: true, isBanned: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRole(id: string, role: Role) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({ where: { id }, data: { role } });
  }

  async updateProfile(userId: string, data: { bio?: string; location?: string; website?: string; avatarUrl?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.userProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  async banUser(id: string, reason: string, bannedById: string, expiresAt?: Date) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { isBanned: true, bannedAt: new Date(), banReason: reason } }),
      this.prisma.userBan.create({
        data: { userId: id, reason, bannedById, expiresAt },
      }),
    ]);
  }

  async unbanUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { isBanned: false, bannedAt: null, banReason: null } }),
      this.prisma.userBan.updateMany({ where: { userId: id, isActive: true }, data: { isActive: false } }),
    ]);
  }
}
