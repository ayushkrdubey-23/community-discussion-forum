import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunitiesService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.community.findMany({
      include: {
        owner: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { members: true, posts: true, categories: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: { name: string; slug: string; description?: string; isPrivate?: boolean }, ownerId: string) {
    const existing = await this.prisma.community.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new BadRequestException('Community slug already exists');

    return this.prisma.community.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        isPrivate: dto.isPrivate || false,
        ownerId,
        members: { create: [{ userId: ownerId, role: 'OWNER' }] },
      },
      include: { owner: { select: { id: true, name: true, avatarUrl: true } } },
    });
  }

  async findOne(slug: string) {
    const community = await this.prisma.community.findUnique({
      where: { slug },
      include: {
        owner: { select: { id: true, name: true, avatarUrl: true } },
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true, role: true } } } },
        categories: true,
        _count: { select: { members: true, posts: true } },
      },
    });
    if (!community) throw new NotFoundException('Community not found');
    return community;
  }

  async join(communityId: string, userId: string) {
    const community = await this.prisma.community.findUnique({ where: { id: communityId } });
    if (!community) throw new NotFoundException('Community not found');

    const existing = await this.prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId, userId } },
    });
    if (existing) throw new BadRequestException('Already a member');

    return this.prisma.communityMember.create({
      data: { communityId, userId },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    });
  }

  async leave(communityId: string, userId: string) {
    const member = await this.prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId, userId } },
    });
    if (!member) throw new NotFoundException('Not a member');
    if (member.role === 'OWNER') throw new BadRequestException('Owner cannot leave');

    return this.prisma.communityMember.delete({
      where: { id: member.id },
    });
  }
}
