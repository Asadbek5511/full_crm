import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from 'argon2';
import { Status } from '@prisma/client';
import { EmailSevice } from 'src/common/email/email.service';

/** Parol hech qachon qaytarilmaydi — qolgan maydonlar bir joyda tanlanadi. */
const teacherSelect = {
  id: true,
  fullname: true,
  email: true,
  contact: true,
  address: true,
  photo: true,
  status: true,
  role: true,
  created_at: true,
  experience: true,
  profession: true,
  website: true,
  bio: true,
  facebook: true,
  telegram: true,
  linkedin: true,
  instagram: true,
  github: true,
  portfolio: true,
} as const;

/**
 * Landing sahifasi (`/public/teachers`) uchun — token so'ralmaydi, shuning
 * uchun shaxsiy ma'lumotlar (email, telefon, manzil) bu yerga kirmaydi.
 */
const teacherPublicSelect = {
  id: true,
  fullname: true,
  photo: true,
  profession: true,
  experience: true,
  bio: true,
  website: true,
  facebook: true,
  telegram: true,
  linkedin: true,
  instagram: true,
  github: true,
  portfolio: true,
} as const;

@Injectable()
export class TeachersService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailSevice,
  ) {}

  async create(payload: CreateTeacherDto, filename?: string | null) {
    // Admin paneli email so'ramaydi — raqamdan o'rin egallovchi qiymat yasaymiz.
    const email =
      payload.email ?? `${payload.contact.replace(/\D/g, '')}@phone.itlive`;

    const exists = await this.prisma.teacher.findFirst({
      where: {
        OR: [{ email }, { contact: payload.contact }],
      },
    });

    if (exists) {
      throw new ConflictException(
        'Teacher already exists with this phone number or email!',
      );
    }

    const hash = await argon2.hash(payload.password);

    await this.prisma.teacher.create({
      data: {
        ...payload,
        email,
        address: payload.address ?? '',
        password: hash,
        photo: filename ?? 'null',
      },
    });

    this.emailService.sendEmail(email, payload.contact, payload.password);

    return {
      success: true,
      message: 'Teacher created successfully!',
    };
  }

  async findAll() {
    const teachers = await this.prisma.teacher.findMany({
      where: {
        status: Status.ACTIVE,
      },
      select: teacherSelect,
    });

    return {
      success: true,
      data: teachers,
    };
  }

  /** Tokensiz ochiladigan ro'yxat — landingdagi mentorlar lentasi shundan quriladi. */
  async findAllPublic() {
    const teachers = await this.prisma.teacher.findMany({
      where: {
        status: Status.ACTIVE,
      },
      select: teacherPublicSelect,
      orderBy: {
        created_at: 'asc',
      },
    });

    return {
      success: true,
      data: teachers,
    };
  }

  async findOne(id: number) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
      select: teacherSelect,
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found with this id!');
    }

    return {
      success: true,
      data: teacher,
    };
  }

  async update(id: number, payload: UpdateTeacherDto) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found with this id!');
    }

    if (payload.password) {
      payload.password = await argon2.hash(payload.password);
    }

    await this.prisma.teacher.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Teacher updated successfully!',
    };
  }

  async remove(id: number) {
    const exists = await this.prisma.teacher.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Teacher not found with this id!');
    }

    // Yozuv butunlay o'chirilmaydi: guruh, davomat, to'lov va sertifikatlar
    // unga bog'langan. Holati INACTIVE bo'ladi va ro'yxatlarga tushmaydi.
    await this.prisma.teacher.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });

    return { success: true, message: 'Teacher deleted successfully!' };
  }
}
