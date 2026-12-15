import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { PaymentStatus, Prisma, Roles, Status } from '@prisma/client';
import argon2 from 'argon2';
import { EmailSevice } from 'src/common/email/email.service';
import { CreateResponseHomeworkDto } from './dto/create-homework.dto';
import {
  ChangeStudentPasswordDto,
  UpdateStudentProfileDto,
} from './dto/student-profile.dto';

/** Profilda parol qaytarilmaydi — qolgan maydonlar bir joyda tanlanadi. */
const profileSelect = {
  id: true,
  fullname: true,
  email: true,
  contact: true,
  address: true,
  photo: true,
  role: true,
  status: true,
  created_at: true,
  notify_lessons: true,
  notify_homework: true,
  notify_grades: true,
} as const;

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailSevice,
  ) {}

  /** O'quvchining o'z profili — guruhlari va sotib olgan kurslari soni bilan. */
  async getMyProfile(currentUser: { id: number; role: Roles }) {
    const student = await this.prisma.student.findUnique({
      where: { id: currentUser.id },
      select: {
        ...profileSelect,
        studentGroups: {
          select: {
            status: true,
            group: {
              select: {
                id: true,
                name: true,
                course: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found!');
    }

    const [coursesCount, certificatesCount] = await Promise.all([
      this.prisma.payment.count({
        where: { studentId: currentUser.id, status: PaymentStatus.PAID },
      }),
      this.prisma.certificate.count({ where: { studentId: currentUser.id } }),
    ]);

    const { studentGroups, ...rest } = student;

    return {
      success: true,
      data: {
        ...rest,
        groups: studentGroups.map((sg) => sg.group),
        courses_count: coursesCount,
        certificates_count: certificatesCount,
      },
    };
  }

  async updateMyProfile(
    payload: UpdateStudentProfileDto,
    currentUser: { id: number; role: Roles },
  ) {
    const student = await this.prisma.student.findUnique({
      where: { id: currentUser.id },
      select: { id: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found!');
    }

    await this.prisma.student.update({
      where: { id: currentUser.id },
      data: { ...payload },
    });

    // Javob GET bilan bir xil shaklda qaytadi — frontend uni to'g'ridan-to'g'ri
    // holatga yozadi, guruhlar va sanoqlar tushib qolmasligi kerak.
    const { data } = await this.getMyProfile(currentUser);

    return { success: true, message: 'Profile updated successfully!', data };
  }

  async changeMyPassword(
    payload: ChangeStudentPasswordDto,
    currentUser: { id: number; role: Roles },
  ) {
    const student = await this.prisma.student.findUnique({
      where: { id: currentUser.id },
      select: { id: true, password: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found!');
    }

    if (!(await argon2.verify(student.password, payload.currentPassword))) {
      throw new BadRequestException('Current password is incorrect!');
    }

    await this.prisma.student.update({
      where: { id: currentUser.id },
      data: { password: await argon2.hash(payload.newPassword) },
    });

    return { success: true, message: 'Password changed successfully!' };
  }

  async getOneGroupLessons(
    groupId: number,
    currentUser: { id: number; role: Roles },
  ) {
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
            description: true,
            video: true,
            created_at: true,
            homeworkResponseStudents: {
              where: {
                studentId: currentUser.id,
              },
              select: {
                homeworkStatus: true,
                homeworkResults: {
                  select: {
                    homeworkStatus: true,
                  },
                },
              },
            },
          },
        },
        lessonVideos: {
          select: { id: true, fiel_name: true, file: true, size: true },
          orderBy: { id: 'asc' },
        },
        _count: {
          select: {
            lessonVideos: true,
          },
        },
      },
      orderBy: { id: 'desc' },
    });

    const formatted = lessons.map((lesson) => {
      const homework = lesson.homework[0];
      const response = homework?.homeworkResponseStudents[0];
      const result = response?.homeworkResults[0];

      let homeworkStatus = 'Bajarilmagan';
      if (response) {
        if (response.homeworkStatus == 'RENDING') {
          homeworkStatus = 'Kutayotgan';
        } else {
          homeworkStatus =
            result?.homeworkStatus == 'ACCEPTED'
              ? 'Qabul qilingan'
              : 'Qaytarilgan';
        }
      }

      return {
        id: lesson.id,
        topic: lesson.topic,
        lesson_date: lesson.created_at,
        homework_date: homework?.created_at ?? null,
        /** Dars videolari — uy vazifasi videosidan alohida. */
        video_count: lesson._count.lessonVideos,
        videos: lesson.lessonVideos.map((v) => ({
          id: v.id,
          name: v.fiel_name,
          file: v.file,
          size: Number(v.size),
        })),
        homework: homework
          ? {
              id: homework.id,
              description: homework.description,
              video: homework.video,
            }
          : null,
        homeworkStatus,
      };
    });

    return {
      success: true,
      data: formatted,
    };
  }

  async getMyGroup(currentUser: { id: number; role: Roles }) {
    if (currentUser.role != Roles.STUDENT) {
      throw new ForbiddenException();
    }

    // Guruh, kurs va mentorlar bitta so'rovda keladi (avval har guruh uchun
    // alohida so'rov yuborilardi — N+1).
    const studentGroups = await this.prisma.studentGroup.findMany({
      where: {
        studentId: currentUser.id,
      },
      select: {
        group: {
          select: {
            id: true,
            name: true,
            start_date: true,
            week_days: true,
            start_time: true,
            course: {
              select: {
                id: true,
                name: true,
                duration_hours: true,
              },
            },
            teacherGroups: {
              where: { status: Status.ACTIVE },
              select: {
                teacher: { select: { id: true, fullname: true } },
              },
            },
          },
        },
      },
    });

    const data = studentGroups.map(({ group }) => {
      const { teacherGroups, ...rest } = group;

      return {
        ...rest,
        teachers: teacherGroups.map((link) => link.teacher),
      };
    });

    return {
      success: true,
      data,
    };
  }

  async getMyCourses(currentUser: { id: number; role: Roles }) {
    if (currentUser.role != Roles.STUDENT) {
      throw new ForbiddenException();
    }

    const payments = await this.prisma.payment.findMany({
      where: {
        studentId: currentUser.id,
        status: PaymentStatus.PAID,
      },
      orderBy: {
        paid_at: 'desc',
      },
      select: {
        id: true,
        amount: true,
        paid_at: true,
        course: {
          select: {
            id: true,
            name: true,
            description: true,
            photo: true,
            price: true,
            duration_hours: true,
            duration_month: true,
            teacher: { select: { id: true, fullname: true, photo: true } },
            _count: {
              select: {
                sections: true,
              },
            },
          },
        },
      },
    });

    type Purchase = {
      id: number;
      amount: Prisma.Decimal;
      paid_at: Date | null;
    };

    const data = payments.map((p) => {
      const { _count, ...course } = p.course;

      return {
        ...course,
        sections_count: _count.sections,
        purchase: {
          id: p.id,
          amount: p.amount,
          paid_at: p.paid_at,
        } as Purchase | null,
      };
    });

    // Offline oqim: admin o'quvchini guruhga qo'shsa, to'lov yozuvi bo'lmasa ham
    // guruh kursi "mening kurslarim" ro'yxatida chiqishi kerak.
    const groupCourses = await this.prisma.studentGroup.findMany({
      where: { studentId: currentUser.id, group: { status: Status.ACTIVE } },
      select: {
        group: {
          select: {
            course: {
              select: {
                id: true,
                name: true,
                description: true,
                photo: true,
                price: true,
                duration_hours: true,
                duration_month: true,
                teacher: { select: { id: true, fullname: true, photo: true } },
                _count: { select: { sections: true } },
              },
            },
          },
        },
      },
    });

    for (const link of groupCourses) {
      const course = link.group.course;

      if (!course || data.some((c) => c.id === course.id)) continue;

      const { _count, ...rest } = course;

      data.push({
        ...rest,
        sections_count: _count.sections,
        purchase: null,
      });
    }

    // Kurs reytingi darslarga qo'yilgan baholardan hisoblanadi — bitta so'rov,
    // keyin xotirada guruhlanadi (har kurs uchun alohida so'rov yuborilmaydi).
    const courseIds = data.map((c) => c.id);

    const grades = courseIds.length
      ? await this.prisma.courseLessonRating.findMany({
          where: { lesson: { section: { courseId: { in: courseIds } } } },
          select: {
            grade: true,
            lesson: { select: { section: { select: { courseId: true } } } },
          },
        })
      : [];

    const totals = new Map<number, { sum: number; count: number }>();

    for (const row of grades) {
      const courseId = row.lesson.section.courseId;
      const acc = totals.get(courseId) ?? { sum: 0, count: 0 };

      acc.sum += row.grade;
      acc.count += 1;
      totals.set(courseId, acc);
    }

    return {
      success: true,
      data: data.map((course) => {
        const acc = totals.get(course.id);

        return {
          ...course,
          rating: acc ? Number((acc.sum / acc.count).toFixed(1)) : null,
        };
      }),
    };
  }

  async create(payload: CreateStudentDto, filename?: string | null) {
    const exists = await this.prisma.student.findFirst({
      where: {
        OR: [{ email: payload.email }, { contact: payload.contact }],
      },
    });

    if (exists) {
      throw new ConflictException(
        'Student already exists with this phone number or email!',
      );
    }

    const hash = await argon2.hash(payload.password);

    await this.prisma.student.create({
      data: {
        ...payload,
        password: hash,
        photo: filename ?? 'null',
      },
    });

    this.emailService.sendEmail(
      payload.email,
      payload.contact,
      payload.password,
    );

    return {
      success: true,
      message: 'Student created successfully!',
    };
  }

  async createResponseHomework(
    lessonId: number,
    homeworkId: number,
    payload: CreateResponseHomeworkDto,
    currentUser: { id: number; role: Roles },
    filename?: string,
  ) {
    const existHomework = await this.prisma.homework.findFirst({
      where: {
        id: homeworkId,
        lessonId,
      },
    });

    if (!existHomework) {
      throw new NotFoundException(
        'Homework not found with this lessonId and homeworkId!',
      );
    }

    await this.prisma.homeworkResponseStudent.create({
      data: {
        ...payload,
        file: filename || null,
        studentId: currentUser.id,
        homeworkId,
      },
    });

    return {
      success: true,
      message: 'Homework uploaded successfully!',
    };
  }

  async findAll() {
    const students = await this.prisma.student.findMany({
      where: {
        status: Status.ACTIVE,
      },
      select: {
        id: true,
        fullname: true,
        email: true,
        contact: true,
        address: true,
        photo: true,
        status: true,
        role: true,
        created_at: true,
      },
    });

    return {
      success: true,
      data: students,
    };
  }

  async findOne(id: number) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      select: {
        id: true,
        fullname: true,
        email: true,
        contact: true,
        address: true,
        photo: true,
        status: true,
        role: true,
        created_at: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found with this id!');
    }

    return {
      success: true,
      data: student,
    };
  }

  async getAllGroupStudents(groupId: number) {
    const groupStudents = await this.prisma.studentGroup.findMany({
      where: {
        groupId,
      },
      select: {
        student: {
          select: {
            id: true,
            fullname: true,
            email: true,
            contact: true,
            address: true,
            photo: true,
          },
        },
      },
    });

    const formated = groupStudents.map((student) => student.student);

    return {
      success: true,
      data: formated,
    };
  }

  async update(id: number, payload: UpdateStudentDto) {
    const student = await this.prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException('Student not found with this id!');
    }

    if (payload.password) {
      payload.password = await argon2.hash(payload.password);
    }

    await this.prisma.student.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Student updated successfully!',
    };
  }

  async remove(id: number) {
    const exists = await this.prisma.student.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Student not found with this id!');
    }

    // Yozuv butunlay o'chirilmaydi: guruh, davomat, to'lov va sertifikatlar
    // unga bog'langan. Holati INACTIVE bo'ladi va ro'yxatlarga tushmaydi.
    await this.prisma.student.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });

    return { success: true, message: 'Student deleted successfully!' };
  }
}
