import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { WeekDays } from '@prisma/client';
import dayjs from 'dayjs';

export interface DayItem {
  day: number;
  month: string;
  date: string;
}

export interface MonthItem {
  month: string;
  year: number;
  isActive: boolean;
  days: DayItem[];
}

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async createAttendance(
    payload: CreateAttendanceDto,
    lessonId: number,
    groupId: number,
  ) {
    const existLesson = await this.prisma.lesson.findFirst({
      where: {
        id: lessonId,
      },
    });

    const existStudents = await this.prisma.student.findMany({
      where: {
        id: {
          in: payload.studentIds,
        },
      },
    });

    if (existStudents.length != payload.studentIds.length) {
      throw new NotFoundException(
        'Some students not found with this studentIds',
      );
    }

    const existGroupStudents = await this.prisma.studentGroup.findMany({
      where: {
        groupId,
        studentId: {
          in: payload.studentIds,
        },
      },
    });

    if (existGroupStudents.length != payload.studentIds.length) {
      throw new NotFoundException('Some students not found in any group!');
    }

    if (!existLesson) {
      throw new NotFoundException('Lesson not found with this lessonId!');
    }

    if (payload.studentIds.length) {
      await this.prisma.attendance.createMany({
        data: payload.studentIds.map((studentId) => ({
          lessonId,
          studentId,
        })),
      });
    }

    return {
      success: true,
      message: 'Attendance recorded!',
    };
  }

  async getAttendanceDays(groupId: number) {
    const group = await this.prisma.group.findUnique({
      where: {
        id: groupId,
      },
      include: {
        course: true,
      },
    });

    if (!group) {
      throw new NotFoundException(
        `Group not found with this groupId = ${groupId}`,
      );
    }

    const weekDayMap: Record<WeekDays, number> = {
      [WeekDays.SUNDAY]: 0,
      [WeekDays.MONDAY]: 1,
      [WeekDays.TUESDAY]: 2,
      [WeekDays.WEDNESDAY]: 3,
      [WeekDays.THURSDAY]: 4,
      [WeekDays.FRIDAY]: 5,
      [WeekDays.SATURDAY]: 6,
    };

    const allowedWeekDays = group.week_days.map((day) => weekDayMap[day]);

    const startDate = dayjs(group.start_date).startOf('day');

    // duration_month tugagan kun (inclusive)
    const endDate = startDate
      .add(group.course.duration_month, 'month')
      .subtract(1, 'day');

    const result: MonthItem[] = [];

    let currentMonth = startDate.startOf('month');

    while (
      currentMonth.isBefore(endDate, 'month') ||
      currentMonth.isSame(endDate, 'month')
    ) {
      const days: DayItem[] = [];

      let currentDay = currentMonth.startOf('month');
      const monthEnd = currentMonth.endOf('month');

      while (
        currentDay.isBefore(monthEnd, 'day') ||
        currentDay.isSame(monthEnd, 'day')
      ) {
        if (
          (currentDay.isAfter(startDate, 'day') ||
            currentDay.isSame(startDate, 'day')) &&
          (currentDay.isBefore(endDate, 'day') ||
            currentDay.isSame(endDate, 'day'))
        ) {
          if (allowedWeekDays.includes(currentDay.day())) {
            days.push({
              day: currentDay.date(),
              month: currentDay.format('MMM'),
              date: currentDay.format('YYYY-MM-DD'),
            });
          }
        }

        currentDay = currentDay.add(1, 'day');
      }

      result.push({
        month: currentMonth.format('MMMM'),
        year: currentMonth.year(),
        isActive: currentMonth.isSame(dayjs(), 'month'),
        days,
      });

      currentMonth = currentMonth.add(1, 'month');
    }

    return result;
  }
}
