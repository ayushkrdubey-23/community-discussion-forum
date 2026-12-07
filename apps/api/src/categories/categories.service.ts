import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}
  list() {
    return this.prisma.category.findMany({ include: { _count: { select: { posts: true } } }, orderBy: { name: 'asc' } });
  }
  create(dto: { name: string; slug: string; desc?: string }) {
    return this.prisma.category.create({ data: dto });
  }
  async update(id: string, dto: { name?: string; slug?: string; desc?: string }) {
    const cat = await this.prisma.category.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    return this.prisma.category.update({ where: { id }, data: dto });
  }
  async remove(id: string) {
    const cat = await this.prisma.category.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    return this.prisma.category.delete({ where: { id } });
  }
}
