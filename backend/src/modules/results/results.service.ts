import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class ResultsService {
  constructor(private prisma: PrismaService) {}

  async findAll(studentId?: number) {
    const data = await this.prisma.homeworkResult.findMany({
      where: studentId ? { homeworkResponseStudent: { studentId } } : {},
      include: {
        teacher: { select: { id: true, fullname: true } },
        homeworkResponseStudent: {
          include: {
            student: { select: { id: true, fullname: true, email: true } },
            homework: {
              include: {
                lesson: {
                  include: {
                    group: {
                      include: { course: { select: { id: true, name: true } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.homeworkResult.findUnique({
      where: { id },
      include: {
        teacher: true,
        homeworkResponseStudent: {
          include: { student: true, homework: { include: { lesson: true } } },
        },
      },
    });

    if (!data) {
      throw new NotFoundException('Result not found with this id!');
    }

    return { success: true, data };
  }
}
