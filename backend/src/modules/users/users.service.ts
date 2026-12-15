import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from 'argon2';
import { Roles, Status } from '@prisma/client';
import { EmailSevice } from 'src/common/email/email.service';
import {
  ChangeUserPasswordDto,
  UpdateUserProfileDto,
} from './dto/user-profile.dto';

/** Profil javobida parol qaytarilmaydi. */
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
} as const;

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailSevice,
  ) {}

  /** Administratorning o'z profili. */
  async getMyProfile(currentUser: { id: number; role: Roles }) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.id },
      select: profileSelect,
    });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    const [groupsCount, lessonsCount] = await Promise.all([
      this.prisma.group.count({ where: { userId: currentUser.id } }),
      this.prisma.lesson.count({ where: { userId: currentUser.id } }),
    ]);

    return {
      success: true,
      data: { ...user, groups_count: groupsCount, lessons_count: lessonsCount },
    };
  }

  async updateMyProfile(
    payload: UpdateUserProfileDto,
    currentUser: { id: number; role: Roles },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    await this.prisma.user.update({
      where: { id: currentUser.id },
      data: { ...payload },
    });

    // Javob GET bilan bir xil shaklda qaytadi — frontend uni to'g'ridan-to'g'ri
    // holatga yozadi.
    const { data } = await this.getMyProfile(currentUser);

    return { success: true, message: 'Profile updated successfully!', data };
  }

  async changeMyPassword(
    payload: ChangeUserPasswordDto,
    currentUser: { id: number; role: Roles },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    if (!(await argon2.verify(user.password, payload.currentPassword))) {
      throw new BadRequestException('Current password is incorrect!');
    }

    await this.prisma.user.update({
      where: { id: currentUser.id },
      data: { password: await argon2.hash(payload.newPassword) },
    });

    return { success: true, message: 'Password changed successfully!' };
  }

  async create(payload: CreateUserDto, filename?: string | null) {
    const exists = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: payload.email }, { contact: payload.contact }],
      },
    });

    if (exists) {
      throw new ConflictException(
        'User already exists with this phone number or email!',
      );
    }

    const hash = await argon2.hash(payload.password);

    await this.prisma.user.create({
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
      message: 'User created successfully!',
    };
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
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
      data: users,
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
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

    if (!user) {
      throw new NotFoundException('User not found with this id!');
    }

    return {
      success: true,
      data: user,
    };
  }

  async update(id: number, payload: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found with this id!');
    }

    if (payload.password) {
      payload.password = await argon2.hash(payload.password);
    }

    await this.prisma.user.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'User updated successfully!',
    };
  }

  async remove(id: number) {
    const exists = await this.prisma.user.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('User not found with this id!');
    }

    // Yozuv butunlay o'chirilmaydi: guruh, davomat, to'lov va sertifikatlar
    // unga bog'langan. Holati INACTIVE bo'ladi va ro'yxatlarga tushmaydi.
    await this.prisma.user.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });

    return { success: true, message: 'User deleted successfully!' };
  }
}
