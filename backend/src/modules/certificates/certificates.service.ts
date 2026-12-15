import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class CertificatesService {
  constructor(private prisma: PrismaService) {}

  private generateNumber() {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `CERT-${year}-${rand}`;
  }

  async create(payload: CreateCertificateDto) {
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

    let number = payload.number ?? this.generateNumber();
    while (await this.prisma.certificate.findUnique({ where: { number } })) {
      number = this.generateNumber();
    }

    const created = await this.prisma.certificate.create({
      data: {
        studentId: payload.studentId,
        courseId: payload.courseId,
        number,
      },
    });

    return {
      success: true,
      message: 'Certificate created successfully!',
      data: created,
    };
  }

  async findAll(studentId?: number) {
    const data = await this.prisma.certificate.findMany({
      where: { ...(studentId ? { studentId } : {}) },
      include: {
        student: { select: { id: true, fullname: true, email: true } },
        course: { select: { id: true, name: true } },
      },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.certificate.findUnique({
      where: { id },
      include: { student: true, course: true },
    });

    if (!data) {
      throw new NotFoundException('Certificate not found with this id!');
    }

    return { success: true, data };
  }

  /**
   * Sertifikat haqiqiyligini raqami bo'yicha tekshiradi — ochiq endpoint
   * (QR-kod / "Sertifikatni tekshirish" sahifasi uchun). Faqat tasdiqlash
   * uchun zarur maydonlar qaytariladi.
   */
  async verify(number: string) {
    const certificate = await this.prisma.certificate.findUnique({
      where: { number },
      select: {
        id: true,
        number: true,
        issued_at: true,
        student: { select: { id: true, fullname: true } },
        course: { select: { id: true, name: true, duration_hours: true } },
      },
    });

    if (!certificate) {
      return {
        success: true,
        data: { valid: false, certificate: null },
      };
    }

    return {
      success: true,
      data: { valid: true, certificate },
    };
  }

  async remove(id: number) {
    const exists = await this.prisma.certificate.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Certificate not found with this id!');
    }

    await this.prisma.certificate.delete({ where: { id } });

    return { success: true, message: 'Certificate deleted successfully!' };
  }
}
