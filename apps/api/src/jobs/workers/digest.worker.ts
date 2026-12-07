import { Worker } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../../notifications/notifications.service';

const connection = { host: process.env.REDIS_HOST || 'localhost', port: Number(process.env.REDIS_PORT || 6379) };

new Worker('digest', async (job) => {
  if (job.name === 'daily-digest') {
    const prisma = new PrismaService();
    await prisma.$connect();
    try {
      const users = await prisma.user.findMany({
        where: { isBanned: false, role: 'MEMBER' },
        include: { notificationPreference: true },
      });

      for (const user of users) {
        const prefs = user.notificationPreference;
        if (!prefs || !prefs.emailDigest) continue;

        const recentPosts = await prisma.post.findMany({
          where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
          take: 10,
          orderBy: { score: 'desc' },
          include: { author: { select: { name: true } }, category: true },
        });

        console.log(`[DIGEST] Sending digest to ${user.email} with ${recentPosts.length} posts`);
      }
    } finally {
      await prisma.$disconnect();
    }
  }
}, { connection });

console.log('Digest worker started');
