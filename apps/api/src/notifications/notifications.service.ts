import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, kind: string, payload: any) {
    return this.prisma.notification.create({
      data: { userId, kind, payload },
    });
  }

  async listForUser(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markSeen(userId: string, notificationId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, id: notificationId },
      data: { seen: true },
    });
  }

  async markAllSeen(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, seen: false }, data: { seen: true } });
  }

  async onMention(mentionedUserId: string, payload: any) {
    return this.create(mentionedUserId, 'mention', payload);
  }

  async onReply(replyToUserId: string, payload: any) {
    return this.create(replyToUserId, 'reply', payload);
  }

  async onDM(userId: string, payload: any) {
    return this.create(userId, 'dm', payload);
  }
}
