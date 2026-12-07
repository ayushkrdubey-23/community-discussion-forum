import {
  Controller, Post, Body, Get, Param, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UploadsService } from './uploads.service';

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(private svc: UploadsService) {}

  @Post('url')
  getUploadUrl(@CurrentUser() user: any, @Body() dto: { fileName: string; contentType: string }) {
    return this.svc.getUploadUrl({ ...dto, userId: user.id });
  }

  @Get('url/:key')
  getFileUrl(@Param('key') key: string) {
    return this.svc.getFileUrl(key);
  }
}
