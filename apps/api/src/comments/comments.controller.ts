import {
  Controller, Get, Post, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CommentsService } from './comments.service';

@Controller('comments')
export class CommentsController {
  constructor(private svc: CommentsService) {}

  @Get('post/:postId')
  listByPost(@Param('postId') postId: string) {
    return this.svc.listByPost(postId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: any, @Body() dto: { postId: string; contentMd: string; parentId?: string }) {
    return this.svc.create(user.id, dto);
  }

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  vote(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: { type: 'UP' | 'DOWN' }) {
    return this.svc.vote(user.id, id, dto.type);
  }
}
