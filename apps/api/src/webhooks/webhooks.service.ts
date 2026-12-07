import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WebhooksService {
  constructor(private prisma: PrismaService) {}
  register(dto: { url: string; events: string[] }) {
    return this.prisma.webhook.create({ data: { url: dto.url, events: dto.events } });
  }
  list() {
    return this.prisma.webhook.findMany({ orderBy: { createdAt: 'desc' } });
  }
}
