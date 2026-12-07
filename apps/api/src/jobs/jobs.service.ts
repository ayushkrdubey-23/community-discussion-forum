import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

export const digestQueue = new Queue('digest', {
  connection: { host: process.env.REDIS_HOST || 'localhost', port: Number(process.env.REDIS_PORT || 6379) },
});

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async scheduleDailyDigest() {
    await digestQueue.add('daily-digest', {}, { repeat: { pattern: '0 9 * * *' } as any });
    return { scheduled: true };
  }

  async sendDigestEmail(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { sent: false };
    console.log(`[DIGEST] Sending daily digest to ${user.email}`);
    return { sent: true, to: user.email };
  }
}
