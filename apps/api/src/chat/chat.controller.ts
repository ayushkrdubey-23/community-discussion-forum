import {
  Controller, Get, Post, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ChatService } from './chat.service';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private svc: ChatService) {}

  @Get('rooms')
  listRooms(@CurrentUser() user: any) {
    return this.svc.listRooms(user.id);
  }

  @Get('rooms/:id')
  findRoom(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.findRoom(id, user.id);
  }

  @Post('rooms')
  createRoom(@CurrentUser() user: any, @Body() dto: { name: string; kind: 'CHANNEL' | 'DM'; userIds: string[] }) {
    return this.svc.createRoom(dto, user.id);
  }

  @Post('rooms/:id/messages')
  createMessage(
    @Param('id') roomId: string,
    @CurrentUser() user: any,
    @Body() dto: { authorId: string; text: string; type?: string; fileUrl?: string },
  ) {
    return this.svc.createMessage(roomId, user.id, dto);
  }

  @Get('rooms/:id/messages')
  getMessages(
    @Param('id') roomId: string,
    @CurrentUser() user: any,
    @Query('cursor') cursor?: string,
  ) {
    return this.svc.getMessages(roomId, user.id, cursor);
  }

  @Post('messages/:id/read')
  markAsRead(@Param('id') messageId: string, @CurrentUser() user: any, @Body() dto: { roomId: string }) {
    return this.svc.markAsRead(dto.roomId, user.id, messageId);
  }

  @Get('unread-count')
  getUnreadCount(@CurrentUser() user: any) {
    return this.svc.getUnreadCount(user.id);
  }
}
