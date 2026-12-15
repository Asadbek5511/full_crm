import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateStudentGroupDto } from '../dto/create-student-group.dto';
import { Status } from '@prisma/client';

@Injectable()
export class StudentGroupService {
  constructor(private prisma: PrismaService) {}

  async createStudentGroup(payload: CreateStudentGroupDto) {
    const studentIds = [...new Set(payload.studentIds)];
    const existStudents = await this.prisma.student.findMany({
      where: {
        id: {
          in: studentIds,
        },
        status: Status.ACTIVE,
      },
    });

    if (existStudents.length != studentIds.length) {
      throw new NotFoundException('Some students not found or inactive!');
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

    // Allaqachon qo'shilganlarni ikkinchi marta yozmaymiz.
    const linked = await this.prisma.studentGroup.findMany({
      where: { groupId: payload.groupId, studentId: { in: studentIds } },
      select: { studentId: true },
    });

    const fresh = studentIds.filter(
      (id) => !linked.some((l) => l.studentId == id),
    );

    if (fresh.length) {
      await this.prisma.studentGroup.createMany({
        data: fresh.map((studentId) => ({
          groupId: payload.groupId,
          studentId,
        })),
      });
    }

    return {
      success: true,
      message: 'Student added to this group!',
    };
  }
}
