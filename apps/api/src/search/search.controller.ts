import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SearchService } from './search.service';

@Controller('search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private svc: SearchService) {}
  @Get('posts')
  posts(@Query('q') q: string) {
    return this.svc.posts(q);
  }
}
