import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class JobsService implements OnModuleInit, OnModuleDestroy {
  private boss: any = null;

  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async onModuleInit() {
    try {
      const { PgBoss } = require('pg-boss');
      this.boss = new PgBoss({
        connectionString: process.env.DATABASE_URL,
      });

      await this.boss.start();

      // Create the digest queue before registering the worker
      await this.boss.createQueue('daily-digest');

      // Register the daily-digest worker
      await this.boss.work('daily-digest', async (job: any) => {
        await this.processDailyDigest();
      });

      console.log('pg-boss job queue initialized (PostgreSQL-backed)');
    } catch (err: any) {
      console.error('Failed to initialize pg-boss:', err.message);
    }
  }

  async onModuleDestroy() {
    if (this.boss) {
      await this.boss.stop();
    }
  }

  async scheduleDailyDigest() {
    if (!this.boss) {
      throw new Error('Job queue not initialized');
    }
    await this.boss.send('daily-digest', {}, { repeat: { cron: '0 9 * * *' } });
    return { scheduled: true };
  }

  async sendDigestEmail(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { sent: false };
    await this.notifications.create(userId, 'system', {
      kind: 'daily-digest',
      date: new Date().toISOString(),
    });
    return { sent: true, to: user.email };
  }

  private async processDailyDigest() {
    const users = await this.prisma.user.findMany({
      where: { isBanned: false, role: 'MEMBER' },
      include: { notificationPreference: true },
    });

    for (const user of users) {
      const prefs = user.notificationPreference;
      if (!prefs || !prefs.emailDigest) continue;

      const recentPosts = await this.prisma.post.findMany({
        where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
        take: 10,
        orderBy: { score: 'desc' },
        include: { author: { select: { name: true } }, category: true },
      });

      await this.notifications.create(user.id, 'system', {
        kind: 'daily-digest',
        date: new Date().toISOString(),
        postCount: recentPosts.length,
      });
    }

    console.log(`[DIGEST] Processed daily digest for ${users.length} users`);
  }
}
