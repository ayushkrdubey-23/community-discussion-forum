import {
  Controller, Get, Patch, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private svc: NotificationsService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.svc.listForUser(user.id);
  }

  @Patch(':id/seen')
  seen(@CurrentUser() user: any, @Param('id') id: string) {
    return this.svc.markSeen(user.id, id);
  }

  @Patch('seen/all')
  seenAll(@CurrentUser() user: any) {
    return this.svc.markAllSeen(user.id);
  }
}
