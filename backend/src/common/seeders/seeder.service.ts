import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import * as argon2 from 'argon2';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { superAdminSeed } from './seed/user.seed';
import {
  frontendCourseSections,
  lessonDescription,
} from './seed/course-content.seed';

@Injectable()
export class SeederService implements OnModuleInit {
  constructor(private prisma: PrismaService) {}

  /**
   * Superadmin har muhitda kerak, demo kontent esa faqat ishlab chiqishda:
   * production bazasiga test kursi va test to'lovi tushmasligi shart.
   */
  private get isProduction() {
    return process.env.NODE_ENV === 'production';
  }

  async onModuleInit() {
    const existsUser = await this.prisma.user.findFirst({
      where: {
        contact: process.env.CONTACT,
      },
    });

    if (existsUser) {
      Logger.log('Superadmin already exists!');
    } else {
      await this.prisma.user.create({
        data: {
          ...superAdminSeed(),
          password: await argon2.hash(process.env.PASSWORD as string),
        },
      });

      Logger.log('Superadmin created!');
    }

    if (this.isProduction) {
      Logger.log("Production muhiti: demo ma'lumotlar seed qilinmadi.");
      return;
    }

    await this.seedTestPurchase();
    await this.seedCourseContent();
  }

  /**
   * "Frontend dasturlash" kursiga tomosha qilinadigan kontent: bo'limlar
   * (modullar) va ularning video darslari. Kursda kontent allaqachon bo'lsa,
   * hech narsa yaratilmaydi — takroriy ishga tushirish xavfsiz.
   */
  private async seedCourseContent() {
    const COURSE_NAME = 'Frontend dasturlash';

    const course = await this.prisma.course.findUnique({
      where: { name: COURSE_NAME },
      select: { id: true },
    });

    if (!course) {
      Logger.warn("Course content seed: kurs topilmadi, o'tkazib yuborildi.");
      return;
    }

    const existsLessons = await this.prisma.courseLesson.count({
      where: {
        section: {
          courseId: course.id,
        },
      },
    });

    if (existsLessons > 0) {
      Logger.log('Course content already exists!');
      return;
    }

    for (const [index, section] of frontendCourseSections.entries()) {
      await this.prisma.section.create({
        data: {
          name: section.name,
          position: index,
          courseId: course.id,
          courseLessons: {
            create: section.lessons.map((lesson, position) => ({
              title: lesson.title,
              description: lessonDescription,
              video_url: lesson.video,
              duration_minutes: lesson.duration_minutes,
              position,
              materials: {
                create: lesson.materials ?? [],
              },
            })),
          },
        },
      });
    }

    const lessonsCount = frontendCourseSections.reduce(
      (sum, s) => sum + s.lessons.length,
      0,
    );
    Logger.log(
      `Course content created: ${frontendCourseSections.length} sections, ${lessonsCount} lessons`,
    );
  }

  /**
   * Test uchun: +998953864202 raqamli o'quvchiga bitta kurs sotib olingan
   * (PAID) holatda biriktiriladi. Shu tufayli "Mening kurslarim" bo'limida
   * ko'rinadi. Idempotent — takroriy ishga tushirishda dublikat yaratmaydi.
   */
  private async seedTestPurchase() {
    const TEST_CONTACT = '+998887145511';
    const COURSE_NAME = 'Frontend dasturlash';

    const student = await this.prisma.student.findUnique({
      where: { contact: TEST_CONTACT },
    });
    const course = await this.prisma.course.findUnique({
      where: { name: COURSE_NAME },
    });

    if (!student || !course) {
      Logger.warn(
        "Test purchase seed: student yoki kurs topilmadi, o'tkazib yuborildi.",
      );
      return;
    }

    const existsPayment = await this.prisma.payment.findFirst({
      where: {
        studentId: student.id,
        courseId: course.id,
        status: PaymentStatus.PAID,
      },
    });

    if (existsPayment) {
      Logger.log('Test purchase already exists!');
      return;
    }

    await this.prisma.payment.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        amount: course.price,
        method: PaymentMethod.PAYME,
        status: PaymentStatus.PAID,
        paid_at: new Date(),
      },
    });

    Logger.log(`Test purchase created: ${student.fullname} -> ${course.name}`);
  }
}
