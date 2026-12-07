import {
  Controller, Post, Get, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { WebhooksService } from './webhooks.service';

@Controller('webhooks')
@UseGuards(JwtAuthGuard)
@Roles('ADMIN')
@UseGuards(RolesGuard)
export class WebhooksController {
  constructor(private svc: WebhooksService) {}
  @Post()
  register(@Body() dto: { url: string; events: string[] }) {
    return this.svc.register(dto);
  }
  @Get()
  list() {
    return this.svc.list();
  }
}
