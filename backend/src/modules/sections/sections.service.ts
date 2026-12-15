import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class SectionsService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateSectionDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: payload.courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    await this.prisma.section.create({ data: { ...payload } });

    return { success: true, message: 'Section created successfully!' };
  }

  async findAll(courseId?: number) {
    const data = await this.prisma.section.findMany({
      where: { status: Status.ACTIVE, ...(courseId ? { courseId } : {}) },
      include: { course: true, _count: { select: { lessons: true } } },
      orderBy: [{ courseId: 'asc' }, { position: 'asc' }],
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.section.findUnique({
      where: { id },
      include: { course: true, lessons: true },
    });

    if (!data) {
      throw new NotFoundException('Section not found with this id!');
    }

    return { success: true, data };
  }

  async update(id: number, payload: UpdateSectionDto) {
    const exists = await this.prisma.section.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Section not found with this id!');
    }

    await this.prisma.section.update({ where: { id }, data: payload });

    return { success: true, message: 'Section updated successfully!' };
  }

  async remove(id: number) {
    const exists = await this.prisma.section.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Section not found with this id!');
    }

    await this.prisma.section.delete({ where: { id } });

    return { success: true, message: 'Section deleted successfully!' };
  }
}
