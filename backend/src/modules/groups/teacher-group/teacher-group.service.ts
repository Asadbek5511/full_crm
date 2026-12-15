import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateStudentGroupDto } from '../dto/create-student-group.dto';
import { Status } from '@prisma/client';
import { CreateTeacherGroupDto } from '../dto/create-teacher-group.dto';

@Injectable()
export class TeacherGroupService {
  constructor(private prisma: PrismaService) {}

  async createTeacherGroup(payload: CreateTeacherGroupDto) {
    const teacherIds = [...new Set(payload.teacherIds)];
    const existTeachers = await this.prisma.teacher.findMany({
      where: {
        id: {
          in: teacherIds,
        },
        status: Status.ACTIVE,
      },
    });

    if (existTeachers.length != teacherIds.length) {
      throw new NotFoundException('Some teachers not found or inactive!');
    }

    const existGroup = await this.prisma.group.findFirst({
      where: {
        id: payload.groupId,
        status: Status.ACTIVE,
      },
    });

    if (!existGroup) {
      throw new NotFoundException(
        `Group not found with this groupId = ${payload.groupId}`,
      );
    }

    await this.prisma.teacherGroup.createMany({
      data: teacherIds.map((teacherId) => ({
        groupId: payload.groupId,
        teacherId,
      })),
    });

    return {
      success: true,
      message: 'Teacher added to this group!',
    };
  }
}
