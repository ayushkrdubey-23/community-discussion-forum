import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('ADMIN')
  @UseGuards(RolesGuard)
  list() {
    return this.usersService.list();
  }

  @Get('me')
  async me(@CurrentUser() user: any) {
    return this.usersService.findByIdWithProfile(user.id);
  }

  @Patch('me/profile')
  async updateProfile(@CurrentUser() user: any, @Body() dto: { bio?: string; location?: string; website?: string; avatarUrl?: string }) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch(':id/role')
  @Roles('ADMIN')
  @UseGuards(RolesGuard)
  updateRole(@Param('id') id: string, @Body() dto: { role: string }) {
    return this.usersService.updateRole(id, dto.role as any);
  }

  @Post(':id/ban')
  @Roles('ADMIN', 'MOD')
  @UseGuards(RolesGuard)
  banUser(@Param('id') id: string, @Body() dto: { reason: string; expiresAt?: string }, @CurrentUser() user: any) {
    return this.usersService.banUser(id, dto.reason, user.id, dto.expiresAt ? new Date(dto.expiresAt) : undefined);
  }

  @Post(':id/unban')
  @Roles('ADMIN', 'MOD')
  @UseGuards(RolesGuard)
  unbanUser(@Param('id') id: string) {
    return this.usersService.unbanUser(id);
  }
}
