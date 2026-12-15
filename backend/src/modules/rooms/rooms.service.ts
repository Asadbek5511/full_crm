import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateRoomDto) {
    const exists = await this.prisma.room.findFirst({
      where: {
        name: payload.name,
      },
    });

    if (exists) {
      throw new ConflictException('Room already exists with this name!');
    }

    await this.prisma.room.create({
      data: {
        ...payload,
      },
    });

    return {
      success: true,
      message: 'Room created successfully!',
    };
  }

  async findAll() {
    const rooms = await this.prisma.room.findMany({
      where: {
        status: Status.ACTIVE,
      },
    });

    return {
      success: true,
      data: rooms,
    };
  }

  async findOne(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Room not found with this id!');
    }

    return {
      success: true,
      data: room,
    };
  }

  async update(id: number, payload: UpdateRoomDto) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Room not found with this id!');
    }

    await this.prisma.room.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Room updated successfully!',
    };
  }

  async remove(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Room not found with this id!');
    }

    await this.prisma.room.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Room deleted successfully!',
    };
  }
}
