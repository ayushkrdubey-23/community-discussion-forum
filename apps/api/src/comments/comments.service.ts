import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VoteType } from '@prisma/client';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async listByPost(postId: string) {
    return this.prisma.comment.findMany({
      where: { postId, parentId: null },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        votes: true,
        _count: { select: { replies: true, votes: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            votes: true,
          },
        },
      },
    });
  }

  async create(userId: string, dto: { postId: string; contentMd: string; parentId?: string }) {
    const post = await this.prisma.post.findUnique({ where: { id: dto.postId } });
    if (!post) throw new NotFoundException('Post not found');
    if (dto.parentId) {
      const parent = await this.prisma.comment.findUnique({ where: { id: dto.parentId } });
      if (!parent) throw new NotFoundException('Parent comment not found');
    }
    return this.prisma.comment.create({
      data: { postId: dto.postId, authorId: userId, contentMd: dto.contentMd, parentId: dto.parentId || null },
      include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    });
  }

  async vote(userId: string, commentId: string, type: VoteType) {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found');
    const existing = await this.prisma.vote.findFirst({ where: { userId, commentId } });
    if (existing) {
      if (existing.type === type) {
        await this.prisma.vote.delete({ where: { id: existing.id } });
        return;
      }
      await this.prisma.vote.update({ where: { id: existing.id }, data: { type } });
      return;
    }
    await this.prisma.vote.create({ data: { userId, commentId, type } });
    return;
  }
}
