import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreatePaymentDto) {
    const student = await this.prisma.student.findUnique({
      where: { id: payload.studentId },
    });
    if (!student) {
      throw new NotFoundException('Student not found with this id!');
    }

    const course = await this.prisma.course.findUnique({
      where: { id: payload.courseId },
    });
    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    await this.prisma.payment.create({
      data: {
        ...payload,
        paid_at: payload.status === PaymentStatus.PAID ? new Date() : null,
      },
    });

    return { success: true, message: 'Payment created successfully!' };
  }

  async findAll(filter: {
    status?: PaymentStatus;
    studentId?: number;
    courseId?: number;
  }) {
    const data = await this.prisma.payment.findMany({
      where: {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.studentId ? { studentId: filter.studentId } : {}),
        ...(filter.courseId ? { courseId: filter.courseId } : {}),
      },
      include: {
        student: {
          select: { id: true, fullname: true, email: true, contact: true },
        },
        course: { select: { id: true, name: true } },
      },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.payment.findUnique({
      where: { id },
      include: { student: true, course: true },
    });

    if (!data) {
      throw new NotFoundException('Payment not found with this id!');
    }

    return { success: true, data };
  }

  async update(id: number, payload: UpdatePaymentDto) {
    const exists = await this.prisma.payment.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Payment not found with this id!');
    }

    await this.prisma.payment.update({
      where: { id },
      data: {
        ...payload,
        ...(payload.status === PaymentStatus.PAID && !exists.paid_at
          ? { paid_at: new Date() }
          : {}),
      },
    });

    return { success: true, message: 'Payment updated successfully!' };
  }

  async remove(id: number) {
    const exists = await this.prisma.payment.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Payment not found with this id!');
    }

    await this.prisma.payment.delete({ where: { id } });

    return { success: true, message: 'Payment deleted successfully!' };
  }
}
