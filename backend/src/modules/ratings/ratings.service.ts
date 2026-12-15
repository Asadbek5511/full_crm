import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateRatingDto) {
    await this.prisma.rating.create({ data: { ...payload } });
    return { success: true, message: 'Rating created successfully!' };
  }

  async findAll() {
    const data = await this.prisma.rating.findMany({
      include: {
        student: { select: { id: true, fullname: true, email: true } },
        teacher: { select: { id: true, fullname: true } },
        lesson: { select: { id: true, topic: true } },
      },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.rating.findUnique({
      where: { id },
      include: { student: true, teacher: true, lesson: true },
    });

    if (!data) {
      throw new NotFoundException('Rating not found with this id!');
    }

    return { success: true, data };
  }

  async update(id: number, payload: UpdateRatingDto) {
    const exists = await this.prisma.rating.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Rating not found with this id!');
    }

    await this.prisma.rating.update({ where: { id }, data: payload });

    return { success: true, message: 'Rating updated successfully!' };
  }

  async remove(id: number) {
    const exists = await this.prisma.rating.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Rating not found with this id!');
    }

    await this.prisma.rating.delete({ where: { id } });

    return { success: true, message: 'Rating deleted successfully!' };
  }
}
