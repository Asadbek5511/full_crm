import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentStatus, Roles } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';

type CurrentUser = { id: number; role: Roles };

/** Imtihondan o'tish uchun kerakli minimal to'g'ri javob ulushi. */
const PASS_THRESHOLD = 0.6;

@Injectable()
export class ExamsService {
  constructor(private prisma: PrismaService) {}

  /* --------------------------- savollar (admin) --------------------------- */

  /** Dars savollari — to'g'ri javob ko'rinadi, shuning uchun faqat admin/mentor. */
  async findQuestions(lessonId?: number) {
    const data = await this.prisma.question.findMany({
      where: { ...(lessonId ? { courseLessonId: lessonId } : {}) },
      orderBy: [{ courseLessonId: 'asc' }, { order: 'asc' }, { id: 'asc' }],
      include: {
        options: { orderBy: { id: 'asc' } },
        courseLesson: { select: { id: true, title: true, sectionId: true } },
      },
    });

    return { success: true, data };
  }

  async createQuestion(payload: CreateQuestionDto) {
    const lesson = await this.prisma.courseLesson.findUnique({
      where: { id: payload.lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found with this id!');
    }

    this.ensureOneCorrectOption(payload.options);

    const created = await this.prisma.question.create({
      data: {
        courseLessonId: payload.lessonId,
        text: payload.text,
        order: payload.order ?? 0,
        options: { create: payload.options },
      },
      include: { options: true },
    });

    return {
      success: true,
      message: 'Question created successfully!',
      data: created,
    };
  }

  async updateQuestion(id: number, payload: UpdateQuestionDto) {
    const question = await this.prisma.question.findUnique({ where: { id } });

    if (!question) {
      throw new NotFoundException('Question not found with this id!');
    }

    if (payload.options) {
      this.ensureOneCorrectOption(payload.options);

      // Variantlar to'liq almashtiriladi — eskilari o'chib, yangilari yoziladi.
      await this.prisma.questionOption.deleteMany({
        where: { questionId: id },
      });
      await this.prisma.questionOption.createMany({
        data: payload.options.map((o) => ({ ...o, questionId: id })),
      });
    }

    await this.prisma.question.update({
      where: { id },
      data: {
        ...(payload.text ? { text: payload.text } : {}),
        ...(payload.order !== undefined ? { order: payload.order } : {}),
      },
    });

    return { success: true, message: 'Question updated successfully!' };
  }

  async removeQuestion(id: number) {
    const question = await this.prisma.question.findUnique({ where: { id } });

    if (!question) {
      throw new NotFoundException('Question not found with this id!');
    }

    await this.prisma.question.delete({ where: { id } });

    return { success: true, message: 'Question deleted successfully!' };
  }

  /* -------------------------- imtihon (o'quvchi) -------------------------- */

  /**
   * Bo'lim imtihoni: shu bo'limdagi barcha darslarning savollari.
   * To'g'ri javob (`is_correct`) javobga qo'shilmaydi.
   */
  async getSectionExam(sectionId: number, currentUser: CurrentUser) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      select: { id: true, name: true, courseId: true },
    });

    if (!section) {
      throw new NotFoundException('Section not found with this id!');
    }

    await this.ensurePurchased(section.courseId, currentUser);

    const questions = await this.prisma.question.findMany({
      where: { courseLesson: { sectionId } },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        text: true,
        options: { select: { id: true, text: true }, orderBy: { id: 'asc' } },
      },
    });

    const previous = await this.prisma.testResult.findUnique({
      where: { studentId_sectionId: { studentId: currentUser.id, sectionId } },
      select: {
        correct_count: true,
        incorrect_count: true,
        passed: true,
        updated_at: true,
      },
    });

    return {
      success: true,
      data: {
        sectionId,
        name: section.name,
        questions_count: questions.length,
        questions,
        my_result: previous,
      },
    };
  }

  /** Javoblarni tekshiradi va natijani saqlaydi (qayta topshirsa — yangilaydi). */
  async submitSectionExam(
    sectionId: number,
    payload: SubmitExamDto,
    currentUser: CurrentUser,
  ) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      select: { id: true, courseId: true },
    });

    if (!section) {
      throw new NotFoundException('Section not found with this id!');
    }

    await this.ensurePurchased(section.courseId, currentUser);

    const questions = await this.prisma.question.findMany({
      where: { courseLesson: { sectionId } },
      include: { options: { select: { id: true, is_correct: true } } },
    });

    if (questions.length === 0) {
      throw new BadRequestException('There are no questions in this section!');
    }

    let correct = 0;

    for (const question of questions) {
      const answer = payload.answers.find((a) => a.questionId === question.id);
      const correctOption = question.options.find((o) => o.is_correct);

      if (answer && correctOption && answer.optionId === correctOption.id) {
        correct++;
      }
    }

    const incorrect = questions.length - correct;
    const passed = correct / questions.length >= PASS_THRESHOLD;

    const result = await this.prisma.testResult.upsert({
      where: { studentId_sectionId: { studentId: currentUser.id, sectionId } },
      create: {
        studentId: currentUser.id,
        sectionId,
        correct_count: correct,
        incorrect_count: incorrect,
        passed,
        time_spent_seconds: payload.time_spent_seconds ?? 0,
      },
      update: {
        correct_count: correct,
        incorrect_count: incorrect,
        passed,
        time_spent_seconds: payload.time_spent_seconds ?? 0,
      },
    });

    return {
      success: true,
      message: 'Exam submitted successfully!',
      data: {
        ...result,
        questions_count: questions.length,
        percent: Math.round((correct / questions.length) * 100),
      },
    };
  }

  /* ---------------------------- natijalar jadval --------------------------- */

  /** Admin/mentor uchun "Test natijalari" jadvali. */
  async findResults(filters: { search?: string; sectionId?: number }) {
    const data = await this.prisma.testResult.findMany({
      where: {
        ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
        ...(filters.search
          ? {
              student: {
                fullname: {
                  contains: filters.search,
                  mode: 'insensitive' as const,
                },
              },
            }
          : {}),
      },
      orderBy: { id: 'desc' },
      include: {
        student: { select: { id: true, fullname: true, email: true } },
        section: {
          select: {
            id: true,
            name: true,
            course: { select: { id: true, name: true } },
          },
        },
      },
    });

    return { success: true, data };
  }

  /** Har bir savolda aynan bitta to'g'ri variant bo'lishi kerak. */
  private ensureOneCorrectOption(options: { is_correct: boolean }[]) {
    const correctCount = options.filter((o) => o.is_correct).length;

    if (options.length < 2) {
      throw new BadRequestException('A question needs at least 2 options!');
    }

    if (correctCount !== 1) {
      throw new BadRequestException(
        'A question needs exactly 1 correct option!',
      );
    }
  }

  /** O'quvchi imtihonni faqat sotib olgan kursida topshira oladi. */
  private async ensurePurchased(courseId: number, currentUser: CurrentUser) {
    if (currentUser.role !== Roles.STUDENT) {
      return;
    }

    const payment = await this.prisma.payment.findFirst({
      where: {
        courseId,
        studentId: currentUser.id,
        status: PaymentStatus.PAID,
      },
      select: { id: true },
    });

    if (!payment) {
      throw new ForbiddenException(
        'This course has not been purchased by you!',
      );
    }
  }
}
