import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RoomType } from '@prisma/client';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async listRooms(userId: string) {
    return this.prisma.room.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, avatarUrl: true, role: true } } },
        },
        _count: { select: { messages: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { author: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findRoom(id: string, userId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 50,
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            readReceipts: { include: { user: { select: { id: true, name: true } } } },
          },
        },
      },
    });
    if (!room) throw new NotFoundException('Room not found');

    const isMember = room.members.some((m: any) => m.userId === userId);
    if (!isMember) throw new UnauthorizedException('Not a member of this room');

    return room;
  }

  async createRoom(dto: { name: string; kind: 'CHANNEL' | 'DM'; userIds: string[] }, creatorId: string) {
    if (dto.kind === 'DM' && dto.userIds.length !== 1) {
      throw new BadRequestException('DM requires exactly one other user');
    }

    const room = await this.prisma.room.create({
      data: {
        kind: dto.kind as RoomType,
        name: dto.name,
        members: {
          create: [
            { userId: creatorId },
            ...dto.userIds.map((uid) => ({ userId: uid })),
          ],
        },
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
      },
    });
    return room;
  }

  async getMessages(roomId: string, userId: string, cursor?: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { members: { where: { userId } } },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.members.length === 0) throw new UnauthorizedException('Not a member');

    return this.prisma.message.findMany({
      where: { roomId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        readReceipts: { include: { user: { select: { id: true, name: true } } } },
      },
    });
  }

  async markAsRead(roomId: string, userId: string, messageId: string) {
    await this.prisma.messageReadReceipt.upsert({
      where: { messageId_userId: { messageId, userId } },
      update: { readAt: new Date() },
      create: { messageId, userId },
    });
    return { success: true };
  }

  async getUnreadCount(userId: string) {
    const rooms = await this.prisma.roomMember.findMany({
      where: { userId },
      include: {
        room: {
          include: {
            messages: {
              where: {
                readReceipts: { none: { userId } },
                authorId: { not: userId },
              },
            },
          },
        },
      },
    });

    let total = 0;
    for (const rm of rooms) {
      total += rm.room.messages.length;
    }
    return { unreadCount: total };
  }

  async createMessage(roomId: string, userId: string, dto: { authorId: string; text: string; type?: string; fileUrl?: string }) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { members: { where: { userId } } },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.members.length === 0) throw new UnauthorizedException('Not a member');

    return this.prisma.message.create({
      data: {
        roomId,
        authorId: dto.authorId,
        text: dto.text,
        type: dto.type as any,
        fileUrl: dto.fileUrl,
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
  }
}
