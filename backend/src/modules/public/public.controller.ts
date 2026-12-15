import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CoursesService } from '../courses/courses.service';
import { TeachersService } from '../teachers/teachers.service';
import { CategoriesService } from '../categories/categories.service';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(
    private readonly courses: CoursesService,
    private readonly teachers: TeachersService,
    private readonly categories: CategoriesService,
  ) {}

  @Get('courses')
  findCourses() {
    return this.courses.findAll();
  }

  @Get('courses/:id')
  findCourse(@Param('id', ParseIntPipe) id: number) {
    return this.courses.findOnePublic(id);
  }

  @Get('teachers')
  findTeachers() {
    // Admin ro'yxatidan farqli: email/telefon/manzil qaytarilmaydi.
    return this.teachers.findAllPublic();
  }

  @Get('categories')
  findCategories() {
    return this.categories.findAll();
  }
}
