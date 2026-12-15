import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { PaymentStatus, Status } from '@prisma/client';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async overview() {
    const [
      admins,
      mentors,
      assistants,
      students,
      courses,
      groups,
      paidPayments,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.teacher.count(),
      this.prisma.assistant.count(),
      this.prisma.student.count(),
      this.prisma.course.count({ where: { status: Status.ACTIVE } }),
      this.prisma.group.count(),
      this.prisma.payment.count({ where: { status: PaymentStatus.PAID } }),
    ]);

    return {
      success: true,
      data: {
        admins,
        mentors,
        assistants,
        students,
        courses,
        groups,
        paidPayments,
      },
    };
  }
}
