import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async create(payload: CreateCourseDto) {
    const exists = await this.prisma.course.findFirst({
      where: {
        name: payload.name,
      },
    });

    if (exists) {
      throw new ConflictException('Course already exists with this name!');
    }

    await this.prisma.course.create({
      data: {
        ...payload,
      },
    });

    return {
      success: true,
      message: 'Course created successfully!',
    };
  }

  async findAll() {
    const courses = await this.prisma.course.findMany({
      where: {
        status: Status.ACTIVE,
      },
      // Kurs kartasi kategoriya yorlig'i va mentor ismini ko'rsatadi;
      // admin ro'yxati esa assistent va bo'limlar sonini ham ko'rsatadi.
      include: {
        category: { select: { id: true, name: true } },
        teacher: { select: { id: true, fullname: true, photo: true } },
        assistant: { select: { id: true, fullname: true, photo: true } },
        _count: { select: { sections: true } },
      },
      orderBy: { id: 'asc' },
    });

    return {
      success: true,
      data: courses,
    };
  }

  async findOne(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        teacher: { select: { id: true, fullname: true, photo: true } },
        assistant: { select: { id: true, fullname: true, photo: true } },
        _count: { select: { sections: true } },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    return {
      success: true,
      data: course,
    };
  }

  /**
   * Landing sahifasidagi kurs — dastur (bo'limlar va dars sarlavhalari) bilan
   * birga. Video havolasi berilmaydi: uni faqat sotib olgan o'quvchi
   * `/course-content/:courseId` orqali oladi.
   */
  async findOnePublic(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        teacher: { select: { id: true, fullname: true, photo: true } },
        sections: {
          where: { status: Status.ACTIVE },
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            name: true,
            position: true,
            courseLessons: {
              where: { status: Status.ACTIVE },
              orderBy: [{ position: 'asc' }, { id: 'asc' }],
              select: { id: true, title: true, duration_minutes: true },
            },
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    const sections = course.sections.map((section) => ({
      id: section.id,
      name: section.name,
      position: section.position,
      courseId: course.id,
      lessons: section.courseLessons,
      lessons_count: section.courseLessons.length,
      duration_minutes: section.courseLessons.reduce(
        (sum, l) => sum + l.duration_minutes,
        0,
      ),
    }));

    return {
      success: true,
      data: {
        ...course,
        sections,
        lessons_count: sections.reduce((sum, s) => sum + s.lessons_count, 0),
      },
    };
  }

  async update(id: number, payload: UpdateCourseDto) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    await this.prisma.course.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Course updated successfully!',
    };
  }

  async remove(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    await this.prisma.course.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Course deleted successfully!',
    };
  }
}
