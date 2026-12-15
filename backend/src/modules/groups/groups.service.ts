import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Prisma, Status } from '@prisma/client';

/** Guruh ro'yxati kurs, xona va biriktirilganlar bilan birga qaytadi. */
const groupInclude = {
  course: { select: { id: true, name: true } },
  room: { select: { id: true, name: true } },
  teacherGroups: {
    select: { teacher: { select: { id: true, fullname: true } } },
  },
  assistantGroups: {
    select: { assistant: { select: { id: true, fullname: true } } },
  },
  studentGroups: {
    select: { student: { select: { id: true, fullname: true } } },
  },
  _count: { select: { studentGroups: true, lessons: true } },
} satisfies Prisma.GroupInclude;

type GroupWithLinks = Prisma.GroupGetPayload<{ include: typeof groupInclude }>;

/**
 * Bitta darsning davomiyligi. Sxemada dars uzunligi yo'q — `Course.duration_hours`
 * butun kursning soatlari (masalan 144), shuning uchun xona bandligini u bilan
 * hisoblab bo'lmaydi.
 */
const LESSON_DURATION_MINUTES = 120;

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  private hoursToMinute(time: string) {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  /** Bog'lovchi jadvallarni frontend kutgan tekis ro'yxatga aylantiradi. */
  private toView(group: GroupWithLinks) {
    const { teacherGroups, assistantGroups, studentGroups, _count, ...rest } =
      group;

    return {
      ...rest,
      teachers: teacherGroups.map((link) => link.teacher),
      assistants: assistantGroups.map((link) => link.assistant),
      students: studentGroups.map((link) => link.student),
      students_count: _count.studentGroups,
      lessons_count: _count.lessons,
    };
  }

  /** Biriktirilayotgan mentorlar mavjud va faol ekanini tekshiradi. */
  private async ensureTeachers(ids: number[]) {
    if (!ids.length) return;

    const exists = await this.prisma.teacher.findMany({
      where: { id: { in: ids }, status: Status.ACTIVE },
      select: { id: true },
    });

    if (exists.length != ids.length) {
      throw new NotFoundException('Some teachers not found or inactive!');
    }
  }

  /** Guruhga qo'shilayotgan o'quvchilar mavjud va faol ekanini tekshiradi. */
  private async ensureStudents(ids: number[]) {
    if (!ids.length) return;

    const exists = await this.prisma.student.findMany({
      where: { id: { in: ids }, status: Status.ACTIVE },
      select: { id: true },
    });

    if (exists.length != ids.length) {
      throw new NotFoundException('Some students not found or inactive!');
    }
  }

  /** Biriktirilayotgan assistentlar mavjud va faol ekanini tekshiradi. */
  private async ensureAssistants(ids: number[]) {
    if (!ids.length) return;

    const exists = await this.prisma.assistant.findMany({
      where: { id: { in: ids }, status: Status.ACTIVE },
      select: { id: true },
    });

    if (exists.length != ids.length) {
      throw new NotFoundException('Some assistants not found or inactive!');
    }
  }

  async create(payload: CreateGroupDto, userId: number) {
    const exists = await this.prisma.group.findFirst({
      where: {
        name: payload.name,
      },
    });

    if (exists) {
      throw new ConflictException('Group already exists with this name!');
    }

    const existCourse = await this.prisma.course.findFirst({
      where: {
        id: payload.courseId,
        status: Status.ACTIVE,
      },
    });

    if (!existCourse) {
      throw new NotFoundException(
        `Course not found with this id=${payload.courseId}!`,
      );
    }

    const existRoom = await this.prisma.room.findFirst({
      where: {
        id: payload.roomId,
        status: Status.ACTIVE,
      },
    });

    if (!existRoom) {
      throw new NotFoundException(
        `Room not found with this id=${payload.roomId}!`,
      );
    }

    const teacherIds = [...new Set(payload.teachers ?? [])];
    const assistantIds = [...new Set(payload.assistants ?? [])];
    const studentIds = [...new Set(payload.students ?? [])];

    await this.ensureTeachers(teacherIds);
    await this.ensureAssistants(assistantIds);

    if (studentIds.length) {
      const existStudents = await this.prisma.student.findMany({
        where: {
          id: { in: studentIds },
          status: Status.ACTIVE,
        },
        select: { id: true },
      });

      if (existStudents.length != studentIds.length) {
        throw new NotFoundException('Some students not found or inactive!');
      }
    }

    const startNew = this.hoursToMinute(payload.start_time);
    const endNew = startNew + LESSON_DURATION_MINUTES;

    // Xona faqat dars kunlari band bo'ladi — kunlari kesishmasa, vaqt bir xil bo'lsa ham bo'ladi.
    const existRoomGroups = await this.prisma.group.findMany({
      where: {
        roomId: existRoom.id,
        status: Status.ACTIVE,
        week_days: { hasSome: payload.week_days },
      },
      select: {
        start_time: true,
      },
    });

    const isBusy = existRoomGroups.some((el) => {
      const startOld = this.hoursToMinute(el.start_time);
      const endOld = startOld + LESSON_DURATION_MINUTES;

      return startOld < endNew && endOld > startNew;
    });

    if (isBusy) {
      throw new ConflictException('Room is busy with this time!');
    }

    const { teachers, assistants, students, ...groupData } = payload;

    await this.prisma.$transaction(async (tx) => {
      const group = await tx.group.create({
        data: {
          ...groupData,
          start_date: new Date(payload.start_date),
          userId,
        },
      });

      if (teacherIds.length) {
        await tx.teacherGroup.createMany({
          data: teacherIds.map((teacherId) => ({
            groupId: group.id,
            teacherId,
          })),
        });
      }

      if (assistantIds.length) {
        await tx.assistantGroup.createMany({
          data: assistantIds.map((assistantId) => ({
            groupId: group.id,
            assistantId,
          })),
        });
      }

      if (studentIds.length) {
        await tx.studentGroup.createMany({
          data: studentIds.map((studentId) => ({
            groupId: group.id,
            studentId,
          })),
        });
      }
    });

    return {
      success: true,
      message: 'Group created successfully!',
    };
  }

  async findAll() {
    const groups = await this.prisma.group.findMany({
      where: {
        status: Status.ACTIVE,
      },
      orderBy: { created_at: 'desc' },
      include: groupInclude,
    });

    return {
      success: true,
      data: groups.map((group) => this.toView(group)),
    };
  }

  async findOne(id: number) {
    const group = await this.prisma.group.findUnique({
      where: { id },
      include: groupInclude,
    });

    if (!group) {
      throw new NotFoundException('Group not found with this id!');
    }

    return {
      success: true,
      data: this.toView(group),
    };
  }

  async update(id: number, payload: UpdateGroupDto) {
    const group = await this.prisma.group.findUnique({
      where: { id },
    });

    if (!group) {
      throw new NotFoundException('Group not found with this id!');
    }

    const { teachers, assistants, students, start_date, ...groupData } =
      payload;

    // `undefined` — tegilmaydi, bo'sh massiv — barcha biriktirilganlar olib tashlanadi.
    const teacherIds = teachers && [...new Set(teachers)];
    const assistantIds = assistants && [...new Set(assistants)];
    const studentIds = students && [...new Set(students)];

    await this.ensureTeachers(teacherIds ?? []);
    await this.ensureAssistants(assistantIds ?? []);
    await this.ensureStudents(studentIds ?? []);

    await this.prisma.$transaction(async (tx) => {
      await tx.group.update({
        where: { id },
        data: {
          ...groupData,
          ...(start_date ? { start_date: new Date(start_date) } : {}),
        },
      });

      // Faqat faol xodim/o'quvchi bog'lanishi almashtiriladi: nofaol (o'chirilgan)
      // a'zolar tanlash ro'yxatida ko'rinmaydi, shuning uchun ular saqlanib qoladi.
      if (teacherIds) {
        await tx.teacherGroup.deleteMany({
          where: { groupId: id, teacher: { status: Status.ACTIVE } },
        });

        if (teacherIds.length) {
          await tx.teacherGroup.createMany({
            data: teacherIds.map((teacherId) => ({ groupId: id, teacherId })),
          });
        }
      }

      if (assistantIds) {
        await tx.assistantGroup.deleteMany({
          where: { groupId: id, assistant: { status: Status.ACTIVE } },
        });

        if (assistantIds.length) {
          await tx.assistantGroup.createMany({
            data: assistantIds.map((assistantId) => ({
              groupId: id,
              assistantId,
            })),
          });
        }
      }

      if (studentIds) {
        await tx.studentGroup.deleteMany({
          where: { groupId: id, student: { status: Status.ACTIVE } },
        });

        if (studentIds.length) {
          await tx.studentGroup.createMany({
            data: studentIds.map((studentId) => ({ groupId: id, studentId })),
          });
        }
      }
    });

    return {
      success: true,
      message: 'Group updated successfully!',
    };
  }

  async remove(id: number) {
    const group = await this.prisma.group.findUnique({
      where: { id },
    });

    if (!group) {
      throw new NotFoundException('Group not found with this id!');
    }

    // Guruhga darslar, davomat, to'lovlar va sertifikatlar bog'langan —
    // yozuv o'chirilmaydi, holati INACTIVE bo'ladi (mentor/o'quvchi bilan bir xil).
    await this.prisma.group.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });

    return {
      success: true,
      message: 'Group deleted successfully!',
    };
  }
}
