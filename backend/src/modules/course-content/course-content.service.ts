import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentStatus, Roles, Status } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';
import { RateLessonDto } from './dto/rate-lesson.dto';

type CurrentUser = { id: number; role: Roles };

@Injectable()
export class CourseContentService {
  constructor(private prisma: PrismaService) {}

  /**
   * Sotib olingan kursning to'liq kontenti: bo'limlar (modullar) → video darslar
   * → materiallar. O'quvchiga faqat PAID to'lovi bo'lsa beriladi, admin/mentor
   * esa kontentni har qanday holatda ko'radi.
   */
  async getContent(courseId: number, currentUser: CurrentUser) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        name: true,
        description: true,
        photo: true,
        sections: {
          where: { status: Status.ACTIVE },
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            name: true,
            position: true,
            courseLessons: {
              where: { status: Status.ACTIVE },
              orderBy: [{ position: 'asc' }, { id: 'asc' }],
              select: {
                id: true,
                title: true,
                description: true,
                video_url: true,
                poster: true,
                duration_minutes: true,
                position: true,
                materials: {
                  orderBy: { id: 'asc' },
                  select: { id: true, name: true, file: true, size: true },
                },
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    if (currentUser.role == Roles.STUDENT) {
      await this.ensurePurchased(courseId, currentUser.id);
    }

    const lessonIds = course.sections.flatMap((s) =>
      s.courseLessons.map((l) => l.id),
    );

    // Har bir darsning o'rtacha bahosi va ovozlar soni.
    const stats = await this.prisma.courseLessonRating.groupBy({
      by: ['lessonId'],
      where: { lessonId: { in: lessonIds } },
      _avg: { grade: true },
      _count: { _all: true },
    });
    const statById = new Map(stats.map((s) => [s.lessonId, s]));

    // O'quvchining o'zi bergan baholari.
    const myGrades = new Map<number, number>();
    if (currentUser.role == Roles.STUDENT) {
      const mine = await this.prisma.courseLessonRating.findMany({
        where: { studentId: currentUser.id, lessonId: { in: lessonIds } },
        select: { lessonId: true, grade: true },
      });
      mine.forEach((r) => myGrades.set(r.lessonId, r.grade));
    }

    const sections = course.sections.map((section) => {
      const lessons = section.courseLessons.map((lesson) => {
        const stat = statById.get(lesson.id);
        return {
          ...lesson,
          my_grade: myGrades.get(lesson.id) ?? null,
          avg_grade: stat?._avg.grade ?? null,
          rating_count: stat?._count._all ?? 0,
        };
      });

      return {
        id: section.id,
        name: section.name,
        position: section.position,
        duration_minutes: lessons.reduce(
          (sum, l) => sum + l.duration_minutes,
          0,
        ),
        lessons,
      };
    });

    return {
      success: true,
      data: {
        id: course.id,
        name: course.name,
        description: course.description,
        photo: course.photo,
        lessons_count: lessonIds.length,
        sections,
      },
    };
  }

  /**
   * Darsga baho qo'yish. Bitta o'quvchi bitta darsni bir marta baholaydi —
   * qayta baholasa, avvalgi bahosi yangilanadi.
   */
  async rateLesson(
    lessonId: number,
    payload: RateLessonDto,
    currentUser: CurrentUser,
  ) {
    const lesson = await this.prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { id: true, section: { select: { courseId: true } } },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found with this id!');
    }

    await this.ensurePurchased(lesson.section.courseId, currentUser.id);

    await this.prisma.courseLessonRating.upsert({
      where: {
        lessonId_studentId: { lessonId, studentId: currentUser.id },
      },
      create: {
        lessonId,
        studentId: currentUser.id,
        grade: payload.grade,
        comment: payload.comment,
      },
      update: {
        grade: payload.grade,
        ...(payload.comment !== undefined ? { comment: payload.comment } : {}),
      },
    });

    const stat = await this.prisma.courseLessonRating.aggregate({
      where: { lessonId },
      _avg: { grade: true },
      _count: { _all: true },
    });

    return {
      success: true,
      message: 'Rating saved successfully!',
      data: {
        lessonId,
        my_grade: payload.grade,
        avg_grade: stat._avg.grade,
        rating_count: stat._count._all,
      },
    };
  }

  /**
   * Kursga kirish huquqini tekshiradi: kurs sotib olingan (PAID) bo'lishi yoki
   * o'quvchi shu kursning guruhiga biriktirilgan bo'lishi kerak (offline oqim).
   */
  private async ensurePurchased(courseId: number, studentId: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { courseId, studentId, status: PaymentStatus.PAID },
      select: { id: true },
    });

    if (payment) return;

    const enrolled = await this.prisma.studentGroup.findFirst({
      where: { studentId, group: { courseId, status: Status.ACTIVE } },
      select: { id: true },
    });

    if (!enrolled) {
      throw new ForbiddenException(
        'This course has not been purchased by you!',
      );
    }
  }
}
