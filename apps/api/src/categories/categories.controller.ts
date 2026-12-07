import {
  Controller, Get, Post, Patch, Delete, Param, Body, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private svc: CategoriesService) {}
  @Get() list() { return this.svc.list(); }
  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN', 'MOD')
  @UseGuards(RolesGuard)
  create(@Body() dto: any) { return this.svc.create(dto); }
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN', 'MOD')
  @UseGuards(RolesGuard)
  update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @UseGuards(RolesGuard)
  remove(@Param('id') id: string) { return this.svc.remove(id); }
}
