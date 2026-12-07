import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmailService {
  constructor(private prisma: PrismaService) {}

  async send(to: string, subject: string, body: string) {
    console.log(`[EMAIL] To: ${to} | Subject: ${subject} | Body: ${body}`);
    return { sent: true, to, subject };
  }
}
