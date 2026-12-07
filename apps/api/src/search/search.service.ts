import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async posts(q: string) {
    if (!q || q.trim() === '') return { items: [], total: 0 };
    return this.prisma.post.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { contentMd: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        category: true,
        tags: true,
      },
    });
  }
}
