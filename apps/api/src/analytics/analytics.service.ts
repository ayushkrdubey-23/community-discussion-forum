import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [
      totalUsers,
      activeUsers,
      totalPosts,
      totalComments,
      totalRooms,
      totalMessages,
      totalReports,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isBanned: false } }),
      this.prisma.post.count(),
      this.prisma.comment.count(),
      this.prisma.room.count(),
      this.prisma.message.count(),
      this.prisma.report.count(),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalPosts,
      totalComments,
      totalRooms,
      totalMessages,
      totalReports,
      generatedAt: new Date().toISOString(),
    };
  }

  async getUserGrowth() {
    const users = await this.prisma.user.groupBy({
      by: ['createdAt'],
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    return users;
  }

  async getPostActivity() {
    const posts = await this.prisma.post.groupBy({
      by: ['createdAt'],
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    return posts;
  }
}
