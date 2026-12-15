import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { Roles, Status } from '@prisma/client';

@Injectable()
export class HomeworksService {
  constructor(private prisma: PrismaService) {}

  async createHomework(
    payload: CreateHomeworkDto,
    currentUser: { id: number; role: Roles },
    video: string | undefined,
    groupId: number,
  ) {
    const existGroup = await this.prisma.group.findFirst({
      where: {
        id: groupId,
        status: Status.ACTIVE,
      },
    });

    if (!existGroup) {
      throw new NotFoundException(
        `Group not found or inactive with this groupId = ${groupId}`,
      );
    }

    if (currentUser.role == Roles.TEACHER) {
      const groupTeacher = await this.prisma.teacherGroup.findFirst({
        where: {
          groupId,
          teacherId: currentUser.id,
          status: Status.ACTIVE,
        },
      });

      if (!groupTeacher) {
        throw new ForbiddenException();
      }
    }

    const existLesson = await this.prisma.lesson.findFirst({
      where: {
        id: payload.lessonId,
      },
      select: {
        groupId: true,
      },
    });

    if (!existLesson) {
      throw new NotFoundException('Lesson not found!');
    }

    if (existLesson.groupId !== groupId) {
      throw new ForbiddenException();
    }

    await this.prisma.homework.create({
      data: {
        ...payload,
        video: video || null,
        teacherId: currentUser.role == Roles.TEACHER ? currentUser.id : null,
        userId: currentUser.role != Roles.TEACHER ? currentUser.id : null,
      },
    });

    return {
      success: true,
      message: 'Homework created!',
    };
  }

  async getHomeworkByGroup(groupId: number) {
    const lessons = await this.prisma.lesson.findMany({
      where: {
        groupId,
      },
      select: {
        id: true,
        topic: true,
        created_at: true,
        homework: {
          select: {
            id: true,
            created_at: true,
          },
        },
      },
    });

    const studentCount = await this.prisma.studentGroup.count({
      where: {
        groupId,
        status: Status.ACTIVE,
      },
    });

    const formatted = lessons.map((lesson) => ({
      id: lesson.id,
      topic: lesson.topic,
      lessonDate: lesson.created_at,
      homeworkId: lesson.homework[0]?.id ?? null,
      homeworkDate: lesson.homework[0]?.created_at ?? null,
      studentCount: studentCount,
    }));

    return {
      success: true,
      data: formatted,
    };
  }
}
