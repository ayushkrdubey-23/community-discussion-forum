import {
  Controller, Post, Get, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ModerationService } from './moderation.service';

@Controller('moderation')
export class ModerationController {
  constructor(private svc: ModerationService) {}

  @Post('flag')
  @UseGuards(JwtAuthGuard)
  flag(@CurrentUser() user: any, @Body() dto: { postId?: string; commentId?: string; reason: string }) {
    return this.svc.flag(user.id, dto);
  }

  @Get('queue')
  @UseGuards(JwtAuthGuard)
  @Roles('MOD', 'ADMIN')
  @UseGuards(RolesGuard)
  queue() {
    return this.svc.queue();
  }

  @Post('resolve/:id')
  @UseGuards(JwtAuthGuard)
  @Roles('MOD', 'ADMIN')
  @UseGuards(RolesGuard)
  resolve(@Param('id') id: string, @Body() dto: { status: 'APPROVED' | 'REJECTED' }) {
    return this.svc.resolve(id, dto);
  }
}
