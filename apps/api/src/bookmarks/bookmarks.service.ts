import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookmarksService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    return this.prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            category: true,
            tags: true,
            _count: { select: { comments: true, votes: true } },
          },
        },
      },
    });
  }

  async add(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');

    const existing = await this.prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } },
    });
    if (existing) throw new BadRequestException('Post already bookmarked');

    return this.prisma.bookmark.create({
      data: { userId, postId },
      include: {
        post: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            category: true,
          },
        },
      },
    });
  }

  async remove(userId: string, postId: string) {
    const bookmark = await this.prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } },
    });
    if (!bookmark) throw new NotFoundException('Bookmark not found');

    return this.prisma.bookmark.delete({ where: { id: bookmark.id } });
  }
}
