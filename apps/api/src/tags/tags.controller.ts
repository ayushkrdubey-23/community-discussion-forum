import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TagsService } from './tags.service';

@Controller('tags')
export class TagsController {
  constructor(private svc: TagsService) {}
  @Get() list() { return this.svc.list(); }
  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN', 'MOD')
  @UseGuards(RolesGuard)
  create(@Body() dto: any) { return this.svc.create(dto); }
}
