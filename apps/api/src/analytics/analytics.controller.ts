import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
@Roles('ADMIN', 'MOD')
@UseGuards(RolesGuard)
export class AnalyticsController {
  constructor(private svc: AnalyticsService) {}

  @Get('stats')
  stats() {
    return this.svc.getStats();
  }

  @Get('user-growth')
  userGrowth() {
    return this.svc.getUserGrowth();
  }

  @Get('post-activity')
  postActivity() {
    return this.svc.getPostActivity();
  }
}
