import {
  Controller, Get, Post, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CommunitiesService } from './communities.service';

@Controller('communities')
export class CommunitiesController {
  constructor(private svc: CommunitiesService) {}

  @Get() list() { return this.svc.list(); }
  @Get(':slug') findOne(@Param('slug') slug: string) { return this.svc.findOne(slug); }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: any, @Body() dto: { name: string; slug: string; description?: string; isPrivate?: boolean }) {
    return this.svc.create(dto, user.id);
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  join(@Param('id') communityId: string, @CurrentUser() user: any) {
    return this.svc.join(communityId, user.id);
  }

  @Post(':id/leave')
  @UseGuards(JwtAuthGuard)
  leave(@Param('id') communityId: string, @CurrentUser() user: any) {
    return this.svc.leave(communityId, user.id);
  }
}
