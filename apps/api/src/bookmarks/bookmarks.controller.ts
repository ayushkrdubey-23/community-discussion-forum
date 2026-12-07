import {
  Controller, Get, Post, Delete, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { BookmarksService } from './bookmarks.service';

@Controller('bookmarks')
@UseGuards(JwtAuthGuard)
export class BookmarksController {
  constructor(private svc: BookmarksService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.svc.list(user.id);
  }

  @Post(':postId')
  add(@CurrentUser() user: any, @Param('postId') postId: string) {
    return this.svc.add(user.id, postId);
  }

  @Delete(':postId')
  remove(@CurrentUser() user: any, @Param('postId') postId: string) {
    return this.svc.remove(user.id, postId);
  }
}
