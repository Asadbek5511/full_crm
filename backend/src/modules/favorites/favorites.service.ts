import { Injectable, NotFoundException } from '@nestjs/common';
import { Roles } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';

type CurrentUser = { id: number; role: Roles };

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  /** O'quvchining sevimli kurslari. */
  async findMy(currentUser: CurrentUser) {
    const favorites = await this.prisma.favorite.findMany({
      where: { studentId: currentUser.id },
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        created_at: true,
        course: {
          select: {
            id: true,
            name: true,
            description: true,
            photo: true,
            price: true,
            duration_hours: true,
            duration_month: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    return {
      success: true,
      data: favorites.map((f) => ({
        ...f.course,
        favorite_id: f.id,
        favorited_at: f.created_at,
      })),
    };
  }

  /**
   * Kursni sevimlilarga qo'shadi, allaqachon qo'shilgan bo'lsa olib tashlaydi.
   * Javobdagi `favorited` — tugmaning yangi holati.
   */
  async toggle(courseId: number, currentUser: CurrentUser) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    const existing = await this.prisma.favorite.findUnique({
      where: {
        studentId_courseId: { studentId: currentUser.id, courseId },
      },
    });

    if (existing) {
      await this.prisma.favorite.delete({ where: { id: existing.id } });

      return {
        success: true,
        message: 'Removed from favorites!',
        data: { courseId, favorited: false },
      };
    }

    await this.prisma.favorite.create({
      data: { studentId: currentUser.id, courseId },
    });

    return {
      success: true,
      message: 'Added to favorites!',
      data: { courseId, favorited: true },
    };
  }
}
