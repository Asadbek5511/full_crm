import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { Roles, Status } from '@prisma/client';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async createLesson(
    payload: CreateLessonDto,
    groupId: number,
    currentUser: { id: number; role: Roles },
  ) {
    const existGroup = await this.prisma.group.findFirst({
      where: {
        id: groupId,
        status: Status.ACTIVE,
      },
      select: {
        teacherGroups: {
          select: {
            teacherId: true,
          },
        },
      },
    });

    if (!existGroup) {
      throw new NotFoundException(
        `Group not found with this groupId = ${groupId}!`,
      );
    }

    if (
      currentUser.role == Roles.TEACHER &&
      !existGroup.teacherGroups.some((tg) => tg.teacherId == currentUser.id)
    ) {
      throw new ForbiddenException(`This group does not belongs to you!`);
    }

    await this.prisma.lesson.create({
      data: {
        topic: payload.topic,
        groupId: groupId,
        teacherId: currentUser.role == Roles.TEACHER ? currentUser.id : null,
        userId: currentUser.role != Roles.TEACHER ? currentUser.id : null,
      },
    });

    return {
      success: true,
      message: 'Lesson created successfully!',
    };
  }

  /**
   * Darsni topadi va unga tegishli ekanini tekshiradi: mentor faqat o'zi
   * biriktirilgan guruh darsini o'zgartira oladi, admin — barchasini.
   */
  private async findOwnLesson(
    id: number,
    currentUser: { id: number; role: Roles },
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        group: { select: { teacherGroups: { select: { teacherId: true } } } },
      },
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson not found with this id = ${id}!`);
    }

    if (
      currentUser.role == Roles.TEACHER &&
      !lesson.group.teacherGroups.some((tg) => tg.teacherId == currentUser.id)
    ) {
      throw new ForbiddenException(`This lesson does not belongs to you!`);
    }

    return lesson;
  }

  async updateLesson(
    id: number,
    payload: UpdateLessonDto,
    currentUser: { id: number; role: Roles },
  ) {
    await this.findOwnLesson(id, currentUser);

    await this.prisma.lesson.update({
      where: { id },
      data: { ...(payload.topic ? { topic: payload.topic } : {}) },
    });

    return {
      success: true,
      message: 'Lesson updated successfully!',
    };
  }

  /**
   * Darsni o'chiradi. Davomat, baho va dars videolari u bilan birga ketadi,
   * lekin o'quvchilar javob bergan uy vazifasi bo'lsa o'chirishga yo'l qo'yilmaydi.
   */
  async removeLesson(id: number, currentUser: { id: number; role: Roles }) {
    await this.findOwnLesson(id, currentUser);

    const answered = await this.prisma.homeworkResponseStudent.count({
      where: { homework: { lessonId: id } },
    });

    if (answered) {
      throw new BadRequestException(
        "O'quvchilar javob bergan uy vazifasi bor — darsni o'chirib bo'lmaydi!",
      );
    }

    await this.prisma.$transaction([
      this.prisma.attendance.deleteMany({ where: { lessonId: id } }),
      this.prisma.rating.deleteMany({ where: { lessonId: id } }),
      this.prisma.lessonVideo.deleteMany({ where: { lessonId: id } }),
      this.prisma.homework.deleteMany({ where: { lessonId: id } }),
      this.prisma.lesson.delete({ where: { id } }),
    ]);

    return {
      success: true,
      message: 'Lesson deleted successfully!',
    };
  }

  /** Darsga video biriktiradi (dars videosi — uy vazifasi videosidan alohida). */
  async addVideo(
    lessonId: number,
    file: Express.Multer.File,
    currentUser: { id: number; role: Roles },
  ) {
    await this.findOwnLesson(lessonId, currentUser);

    const video = await this.prisma.lessonVideo.create({
      data: {
        lessonId,
        fiel_name: file.originalname,
        file: file.filename,
        size: file.size,
        teacherId: currentUser.role == Roles.TEACHER ? currentUser.id : null,
        userId: currentUser.role != Roles.TEACHER ? currentUser.id : null,
      },
      select: {
        id: true,
        fiel_name: true,
        file: true,
        size: true,
        created_at: true,
      },
    });

    return {
      success: true,
      message: 'Lesson video uploaded successfully!',
      data: video,
    };
  }

  async removeVideo(videoId: number, currentUser: { id: number; role: Roles }) {
    const video = await this.prisma.lessonVideo.findUnique({
      where: { id: videoId },
      select: { id: true, lessonId: true },
    });

    if (!video) {
      throw new NotFoundException(
        `Lesson video not found with this id = ${videoId}!`,
      );
    }

    await this.findOwnLesson(video.lessonId, currentUser);
    await this.prisma.lessonVideo.delete({ where: { id: videoId } });

    return {
      success: true,
      message: 'Lesson video deleted successfully!',
    };
  }

  async getAllLessonsByGroup(groupId: number) {
    const existGroup = await this.prisma.group.findFirst({
      where: {
        id: groupId,
        status: Status.ACTIVE,
      },
    });

    if (!existGroup) {
      throw new NotFoundException(
        `Group not found with this groupId = ${groupId}!`,
      );
    }

    const groupLessons = await this.prisma.lesson.findMany({
      where: {
        groupId,
      },
      select: {
        id: true,
        topic: true,
        created_at: true,
      },
    });

    return {
      success: true,
      data: groupLessons,
    };
  }
}
