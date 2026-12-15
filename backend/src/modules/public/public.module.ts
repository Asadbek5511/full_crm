import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { CoursesService } from '../courses/courses.service';
import { TeachersService } from '../teachers/teachers.service';
import { CategoriesService } from '../categories/categories.service';
import { PrismaModule } from 'src/core/database/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PublicController],
  providers: [CoursesService, TeachersService, CategoriesService],
})
export class PublicModule {}
