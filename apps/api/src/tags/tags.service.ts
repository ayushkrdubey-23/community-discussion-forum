import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}
  list() {
    return this.prisma.tag.findMany({ include: { _count: { select: { posts: true } } }, orderBy: { name: 'asc' } });
  }
  create(dto: { name: string; slug: string }) {
    return this.prisma.tag.create({ data: dto });
  }
}
