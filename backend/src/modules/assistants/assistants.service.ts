import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAssistantDto } from './dto/create-assistant.dto';
import { UpdateAssistantDto } from './dto/update-assistant.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';
import argon2 from 'argon2';

@Injectable()
export class AssistantsService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateAssistantDto) {
    const exists = await this.prisma.assistant.findFirst({
      where: { OR: [{ email: payload.email }, { contact: payload.contact }] },
    });

    if (exists) {
      throw new ConflictException(
        'Assistant already exists with this email or phone number!',
      );
    }

    await this.prisma.assistant.create({
      data: {
        fullname: payload.fullname,
        email: payload.email,
        contact: payload.contact,
        address: payload.address ?? '',
        password: await argon2.hash(payload.password),
      },
    });

    return { success: true, message: 'Assistant created successfully!' };
  }

  async findAll() {
    const data = await this.prisma.assistant.findMany({
      where: { status: Status.ACTIVE },
      omit: { password: true },
      orderBy: { id: 'desc' },
    });

    return { success: true, data };
  }

  async findOne(id: number) {
    const data = await this.prisma.assistant.findUnique({
      where: { id },
      omit: { password: true },
    });

    if (!data) {
      throw new NotFoundException('Assistant not found with this id!');
    }

    return { success: true, data };
  }

  async update(id: number, payload: UpdateAssistantDto) {
    const exists = await this.prisma.assistant.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Assistant not found with this id!');
    }

    await this.prisma.assistant.update({
      where: { id },
      data: {
        ...payload,
        ...(payload.password
          ? { password: await argon2.hash(payload.password) }
          : {}),
      },
    });

    return { success: true, message: 'Assistant updated successfully!' };
  }

  async remove(id: number) {
    const exists = await this.prisma.assistant.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Assistant not found with this id!');
    }

    await this.prisma.assistant.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });

    return { success: true, message: 'Assistant deleted successfully!' };
  }
}
