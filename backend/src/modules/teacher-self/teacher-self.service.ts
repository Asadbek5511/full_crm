import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { HomeworkStatus, Roles, Status } from '@prisma/client';
import argon2 from 'argon2';
import { PrismaService } from 'src/core/database/prisma.service';
import {
  ChangePasswordDto,
  GradeHomeworkDto,
  SaveAttendanceDto,
  UpdateMentorProfileDto,
} from './dto/mentor.dto';

type CurrentUser = { id: number; role: Roles };

/**
 * Mentor paneli endpointlari. Har bir so'rov `TeacherGroup` orqali "bu guruh
 * meniki" tekshiruvidan o'tadi — mentor boshqa guruhning ma'lumotini ko'ra
 * olmaydi.
 *
 * ASSISTANT ham shu panelga kiradi: u `AssistantGroup` orqali biriktirilgan
 * guruhlarni ko'radi, lekin yozuv amallari (baholash, davomat) faqat TEACHER
 * uchun ochiq — bu kontrollerdagi rol tekshiruvi bilan hal qilingan.
 */
@Injectable()
export class TeacherSelfService {
  constructor(private prisma: PrismaService) {}

  private isTeacher(currentUser: CurrentUser) {
    return currentUser.role === Roles.TEACHER;
  }

  /** Mentorga (yoki assistentga) biriktirilgan guruh id'lari. */
  private async myGroupIds(currentUser: CurrentUser): Promise<number[]> {
    if (!this.isTeacher(currentUser)) {
      const links = await this.prisma.assistantGroup.findMany({
        where: { assistantId: currentUser.id },
        select: { groupId: true },
      });

      return links.map((l) => l.groupId);
    }

    const links = await this.prisma.teacherGroup.findMany({
      where: { teacherId: currentUser.id },
      select: { groupId: true },
    });

    return links.map((l) => l.groupId);
  }

  private async ensureMyGroup(currentUser: CurrentUser, groupId: number) {
    const link = this.isTeacher(currentUser)
      ? await this.prisma.teacherGroup.findFirst({
          where: { teacherId: currentUser.id, groupId },
          select: { id: true },
        })
      : await this.prisma.assistantGroup.findFirst({
          where: { assistantId: currentUser.id, groupId },
          select: { id: true },
        });

    if (!link) {
      throw new ForbiddenException('This group does not belong to you!');
    }
  }

  /** Boshqaruv paneli raqamlari. */
  async getOverview(currentUser: CurrentUser) {
    const groupIds = await this.myGroupIds(currentUser);

    const [studentsCount, lessonsCount, pendingHomeworks] = await Promise.all([
      this.prisma.studentGroup.count({
        where: { groupId: { in: groupIds }, status: Status.ACTIVE },
      }),
      this.prisma.lesson.count({ where: { groupId: { in: groupIds } } }),
      this.prisma.homeworkResponseStudent.count({
        where: {
          homeworkStatus: HomeworkStatus.RENDING,
          homework: { lesson: { groupId: { in: groupIds } } },
        },
      }),
    ]);

    return {
      success: true,
      data: {
        groups: groupIds.length,
        students: studentsCount,
        lessons: lessonsCount,
        pending_homeworks: pendingHomeworks,
      },
    };
  }

  /** "Guruhlarim" — kurs, xona, jadval va o'quvchilar soni bilan. */
  async getMyGroups(currentUser: CurrentUser) {
    const groupIds = await this.myGroupIds(currentUser);

    const groups = await this.prisma.group.findMany({
      where: { id: { in: groupIds } },
      orderBy: { id: 'asc' },
      select: {
        id: true,
        name: true,
        week_days: true,
        start_time: true,
        start_date: true,
        status: true,
        course: { select: { id: true, name: true } },
        room: { select: { name: true } },
        _count: { select: { studentGroups: true, lessons: true } },
      },
    });

    return {
      success: true,
      data: groups.map((g) => ({
        id: g.id,
        name: g.name,
        week_days: g.week_days,
        start_time: g.start_time,
        start_date: g.start_date,
        status: g.status,
        course: g.course,
        room: g.room?.name ?? null,
        students_count: g._count.studentGroups,
        lessons_count: g._count.lessons,
      })),
    };
  }

  /** Bitta guruhning o'quvchilari (davomat foizi bilan). */
  async getGroupStudents(groupId: number, currentUser: CurrentUser) {
    await this.ensureMyGroup(currentUser, groupId);

    const [links, lessonsCount] = await Promise.all([
      this.prisma.studentGroup.findMany({
        where: { groupId },
        orderBy: { id: 'asc' },
        select: {
          status: true,
          student: {
            select: {
              id: true,
              fullname: true,
              email: true,
              contact: true,
              photo: true,
            },
          },
        },
      }),
      this.prisma.lesson.count({ where: { groupId } }),
    ]);

    const studentIds = links.map((l) => l.student.id);

    const present = await this.prisma.attendance.groupBy({
      by: ['studentId'],
      where: {
        studentId: { in: studentIds },
        lesson: { groupId },
        status: { not: 'ABSENT' },
      },
      _count: { _all: true },
    });
    const presentById = new Map(
      present.map((p) => [p.studentId, p._count._all]),
    );

    return {
      success: true,
      data: links.map((l) => ({
        ...l.student,
        status: l.status,
        lessons_count: lessonsCount,
        attended: presentById.get(l.student.id) ?? 0,
        attendance_percent: lessonsCount
          ? Math.round(
              ((presentById.get(l.student.id) ?? 0) / lessonsCount) * 100,
            )
          : 0,
      })),
    };
  }

  /** Barcha guruhlarimdagi o'quvchilar — "O'quvchilar" sahifasi uchun. */
  async getMyStudents(currentUser: CurrentUser) {
    const groupIds = await this.myGroupIds(currentUser);

    const links = await this.prisma.studentGroup.findMany({
      where: { groupId: { in: groupIds } },
      orderBy: { id: 'asc' },
      select: {
        status: true,
        group: { select: { id: true, name: true } },
        student: {
          select: {
            id: true,
            fullname: true,
            email: true,
            contact: true,
            photo: true,
          },
        },
      },
    });

    return {
      success: true,
      data: links.map((l) => ({
        ...l.student,
        status: l.status,
        group: l.group,
      })),
    };
  }

  /** Guruhlarimdagi barcha darslar. */
  async getMyLessons(currentUser: CurrentUser) {
    const groupIds = await this.myGroupIds(currentUser);

    const lessons = await this.prisma.lesson.findMany({
      where: { groupId: { in: groupIds } },
      orderBy: { id: 'desc' },
      select: {
        id: true,
        topic: true,
        created_at: true,
        group: {
          select: { id: true, name: true, course: { select: { name: true } } },
        },
        lessonVideos: {
          select: { id: true, fiel_name: true, file: true, size: true },
          orderBy: { id: 'asc' },
        },
        _count: { select: { homework: true, attendances: true } },
      },
    });

    return {
      success: true,
      data: lessons.map((l) => ({
        id: l.id,
        topic: l.topic,
        created_at: l.created_at,
        group: {
          id: l.group.id,
          name: l.group.name,
          course: l.group.course?.name ?? null,
        },
        homework_count: l._count.homework,
        attendance_count: l._count.attendances,
        // Dars videolari — bitta so'rovda keladi (N+1 yo'q).
        videos: l.lessonVideos.map((v) => ({
          id: v.id,
          name: v.fiel_name,
          file: v.file,
          size: Number(v.size),
        })),
      })),
    };
  }

  /** Tekshirish uchun kelgan uy vazifalari. */
  async getMyHomeworkResponses(currentUser: CurrentUser) {
    const groupIds = await this.myGroupIds(currentUser);

    const responses = await this.prisma.homeworkResponseStudent.findMany({
      where: { homework: { lesson: { groupId: { in: groupIds } } } },
      orderBy: [{ homeworkStatus: 'asc' }, { id: 'desc' }],
      select: {
        id: true,
        description: true,
        file: true,
        homeworkStatus: true,
        created_at: true,
        student: {
          select: { id: true, fullname: true, email: true, photo: true },
        },
        homework: {
          select: {
            id: true,
            description: true,
            lesson: {
              select: {
                id: true,
                topic: true,
                group: { select: { id: true, name: true } },
              },
            },
          },
        },
        homeworkResults: {
          orderBy: { id: 'desc' },
          take: 1,
          select: {
            id: true,
            grade: true,
            description: true,
            homeworkStatus: true,
          },
        },
      },
    });

    return {
      success: true,
      data: responses.map((r) => ({
        id: r.id,
        description: r.description,
        file: r.file,
        status: r.homeworkStatus,
        created_at: r.created_at,
        student: r.student,
        homework: {
          id: r.homework.id,
          description: r.homework.description,
          lesson: r.homework.lesson,
        },
        result: r.homeworkResults[0] ?? null,
      })),
    };
  }

  /** Uy vazifasini baholash — natija yoziladi va topshiriq holati yangilanadi. */
  async gradeHomework(
    responseId: number,
    payload: GradeHomeworkDto,
    currentUser: CurrentUser,
  ) {
    const response = await this.prisma.homeworkResponseStudent.findUnique({
      where: { id: responseId },
      select: {
        id: true,
        homework: { select: { lesson: { select: { groupId: true } } } },
      },
    });

    if (!response) {
      throw new NotFoundException('Homework response not found with this id!');
    }

    await this.ensureMyGroup(currentUser, response.homework.lesson.groupId);

    await this.prisma.$transaction([
      // Bitta topshiriqqa bitta natija: qayta baholanganda eskisi almashtiriladi,
      // aks holda «Natijalar» ro'yxatida bir o'quvchi takror-takror ko'rinadi.
      this.prisma.homeworkResult.deleteMany({
        where: { homeworkResponseStudentId: responseId },
      }),
      this.prisma.homeworkResult.create({
        data: {
          homeworkResponseStudentId: responseId,
          teacherId: currentUser.id,
          grade: payload.grade,
          description: payload.description,
          homeworkStatus: payload.status,
        },
      }),
      this.prisma.homeworkResponseStudent.update({
        where: { id: responseId },
        data: { homeworkStatus: payload.status },
      }),
    ]);

    return { success: true, message: 'Homework graded successfully!' };
  }

  /** Darsning saqlangan davomati (sahifa ochilganda oldindan to'ldirish uchun). */
  async getLessonAttendance(
    groupId: number,
    lessonId: number,
    currentUser: CurrentUser,
  ) {
    await this.ensureMyGroup(currentUser, groupId);

    const marks = await this.prisma.attendance.findMany({
      where: { lessonId, lesson: { groupId } },
      select: { studentId: true, status: true },
    });

    return { success: true, data: marks };
  }

  /**
   * Davomatni saqlash. Keldi/Kechikdi/Kelmadi uchun bitta yozuv — qayta
   * saqlansa yangilanadi (dublikat hosil bo'lmaydi).
   */
  async saveAttendance(
    groupId: number,
    lessonId: number,
    payload: SaveAttendanceDto,
    currentUser: CurrentUser,
  ) {
    await this.ensureMyGroup(currentUser, groupId);

    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, groupId },
      select: { id: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found in this group!');
    }

    const studentIds = payload.marks.map((m) => m.studentId);
    const inGroup = await this.prisma.studentGroup.count({
      where: { groupId, studentId: { in: studentIds } },
    });

    if (inGroup != studentIds.length) {
      throw new NotFoundException('Some students are not in this group!');
    }

    await this.prisma.$transaction(
      payload.marks.map((mark) =>
        this.prisma.attendance.upsert({
          where: {
            lessonId_studentId: { lessonId, studentId: mark.studentId },
          },
          create: { lessonId, studentId: mark.studentId, status: mark.status },
          update: { status: mark.status },
        }),
      ),
    );

    return {
      success: true,
      message: 'Attendance saved successfully!',
      data: { lessonId, saved: payload.marks.length },
    };
  }

  /** Rolga qarab kerakli jadval — TEACHER: `teacher`, ASSISTANT: `assistant`. */
  private profileDelegate(currentUser: CurrentUser) {
    return this.isTeacher(currentUser)
      ? this.prisma.teacher
      : this.prisma.assistant;
  }

  /** Mentorning (yoki assistentning) o'z profili. */
  async getProfile(currentUser: CurrentUser) {
    const profile = await (this.profileDelegate(currentUser) as any).findUnique(
      {
        where: { id: currentUser.id },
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
      },
    );

    if (!profile) {
      throw new NotFoundException('Profile not found!');
    }

    const groupsCount = this.isTeacher(currentUser)
      ? await this.prisma.teacherGroup.count({
          where: { teacherId: currentUser.id },
        })
      : await this.prisma.assistantGroup.count({
          where: { assistantId: currentUser.id },
        });

    return { success: true, data: { ...profile, groups_count: groupsCount } };
  }

  async updateProfile(
    payload: UpdateMentorProfileDto,
    currentUser: CurrentUser,
  ) {
    const delegate = this.profileDelegate(currentUser) as any;

    const profile = await delegate.findUnique({
      where: { id: currentUser.id },
      select: { id: true },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found!');
    }

    await delegate.update({
      where: { id: currentUser.id },
      data: { ...payload },
    });

    return { success: true, message: 'Profile updated successfully!' };
  }

  /** Parolni almashtirish — joriy parol tekshiriladi. */
  async changePassword(payload: ChangePasswordDto, currentUser: CurrentUser) {
    const delegate = this.profileDelegate(currentUser) as any;

    const profile = await delegate.findUnique({
      where: { id: currentUser.id },
      select: { id: true, password: true },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found!');
    }

    if (!(await argon2.verify(profile.password, payload.currentPassword))) {
      throw new BadRequestException('Current password is incorrect!');
    }

    await delegate.update({
      where: { id: currentUser.id },
      data: { password: await argon2.hash(payload.newPassword) },
    });

    return { success: true, message: 'Password changed successfully!' };
  }
}
