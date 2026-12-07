import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VoteType } from '@prisma/client';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async list({ page = 1, take = 20, tag }: { page?: number; take?: number; tag?: string }) {
    const skip = (page - 1) * take;
    const where = tag ? { tags: { some: { slug: tag } } } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true, role: true } },
          category: true,
          tags: true,
          _count: { select: { comments: true, votes: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);
    return { items, total, page, take };
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true, role: true } },
        category: true,
        tags: true,
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            votes: true,
            _count: { select: { replies: true } },
          },
        },
        votes: true,
        _count: { select: { comments: true, votes: true } },
      },
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(userId: string, dto: { title: string; contentMd: string; categoryId: string; tagIds?: string[] }) {
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category) throw new NotFoundException('Category not found');
    return this.prisma.post.create({
      data: {
        title: dto.title,
        contentMd: dto.contentMd,
        authorId: userId,
        categoryId: dto.categoryId,
        tags: dto.tagIds ? { connect: dto.tagIds.map((id) => ({ id })) } : undefined,
      },
      include: { author: true, category: true, tags: true },
    });
  }

  async vote(userId: string, postId: string, type: VoteType) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');

    const existing = await this.prisma.vote.findFirst({
      where: { userId, postId },
    });

    if (existing) {
      if (existing.type === type) {
        await this.prisma.vote.delete({ where: { id: existing.id } });
        return this.prisma.post.update({
          where: { id: postId },
          data: { score: { decrement: type === 'UP' ? 1 : -1 } },
        });
      }
      await this.prisma.vote.update({ where: { id: existing.id }, data: { type } });
      return this.prisma.post.update({
        where: { id: postId },
        data: { score: { increment: type === 'UP' ? 2 : -2 } },
      });
    }

    await this.prisma.vote.create({ data: { userId, postId, type } });
    return this.prisma.post.update({
      where: { id: postId },
      data: { score: { increment: type === 'UP' ? 1 : -1 } },
    });
  }
}
