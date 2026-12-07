import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ModerationService {
  constructor(private prisma: PrismaService) {}

  async flag(reporterId: string, dto: { postId?: string; commentId?: string; reason: string }) {
    if (!dto.postId && !dto.commentId) throw new BadRequestException('Target required');
    if (dto.postId && dto.commentId) throw new BadRequestException('Flag one target only');
    return this.prisma.flag.create({
      data: { reason: dto.reason, reporterId, targetPostId: dto.postId, targetCommentId: dto.commentId },
      include: { reporter: { select: { id: true, name: true } } },
    });
  }

  async queue() {
    return this.prisma.flag.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, name: true } },
        targetPost: { select: { id: true, title: true } },
        targetComment: { select: { id: true, contentMd: true } },
      },
    });
  }

  async resolve(id: string, dto: { status: 'APPROVED' | 'REJECTED' }) {
    const flag = await this.prisma.flag.findUnique({ where: { id } });
    if (!flag) throw new NotFoundException('Flag not found');
    return this.prisma.flag.update({ where: { id }, data: { status: dto.status } });
  }
}
