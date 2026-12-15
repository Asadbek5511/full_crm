import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateCategoryDto) {
    const exists = await this.prisma.category.findFirst({
      where: { name: payload.name },
    });

    if (exists) {
      throw new ConflictException('Category already exists with this name!');
    }

    await this.prisma.category.create({ data: { ...payload } });

    return { success: true, message: 'Category created successfully!' };
  }

  async findAll() {
    const data = await this.prisma.category.findMany({
      where: { status: Status.ACTIVE },
      include: { _count: { select: { courses: true } } },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.category.findUnique({ where: { id } });

    if (!data) {
      throw new NotFoundException('Category not found with this id!');
    }

    return { success: true, data };
  }

  async update(id: number, payload: UpdateCategoryDto) {
    const exists = await this.prisma.category.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Category not found with this id!');
    }

    await this.prisma.category.update({ where: { id }, data: payload });

    return { success: true, message: 'Category updated successfully!' };
  }

  async remove(id: number) {
    const exists = await this.prisma.category.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Category not found with this id!');
    }

    await this.prisma.category.delete({ where: { id } });

    return { success: true, message: 'Category deleted successfully!' };
  }
}
