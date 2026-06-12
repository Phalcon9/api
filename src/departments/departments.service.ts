import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.department.findMany({ orderBy: { order: 'asc' } });
  }

  async findBySlug(slug: string) {
    const department = await this.prisma.department.findUnique({
      where: { slug },
    });
    if (!department) {
      throw new NotFoundException(`Department "${slug}" not found.`);
    }
    return department;
  }
}
