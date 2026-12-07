import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { JobsService } from './jobs.service';

@Controller('jobs')
@UseGuards(JwtAuthGuard)
@Roles('ADMIN')
@UseGuards(RolesGuard)
export class JobsController {
  constructor(private svc: JobsService) {}

  @Post('digest/schedule')
  schedule() {
    return this.svc.scheduleDailyDigest();
  }

  @Post('digest/send/:userId')
  send(@Param() params: any) {
    return this.svc.sendDigestEmail(params.userId);
  }
}
