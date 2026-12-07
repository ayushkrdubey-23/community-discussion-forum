import {
  Controller, Get, Post, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private svc: PostsService) {}

  @Get() list(@Query() q: any) {
    return this.svc.list({ page: q.page, take: q.take, tag: q.tag });
  }

  @Get(':id') findOne(@Param('id') id: string) {
    return this.svc.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: any, @Body() dto: any) {
    return this.svc.create(user.id, dto);
  }

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  vote(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: { type: 'UP' | 'DOWN' }) {
    return this.svc.vote(user.id, id, dto.type);
  }
}
