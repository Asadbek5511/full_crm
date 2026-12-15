import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { RolesGuard } from 'src/common/decorators/roles';
import { CourseContentService } from './course-content.service';
import { RateLessonDto } from './dto/rate-lesson.dto';

@ApiTags('course-content')
@ApiBearerAuth()
@Controller('course-content')
export class CourseContentController {
  constructor(private readonly courseContentService: CourseContentService) {}

  @ApiOperation({
    summary:
      "Kursning bo'limlari va video darslari (o'quvchida PAID to'lov bo'lishi shart)",
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT, Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get(':courseId')
  getContent(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Req() req: Request,
  ) {
    return this.courseContentService.getContent(courseId, req['user']);
  }

  @ApiOperation({ summary: `Darsga baho qo'yish — ${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Put('lessons/:lessonId/rating')
  rateLesson(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Body() payload: RateLessonDto,
    @Req() req: Request,
  ) {
    return this.courseContentService.rateLesson(lessonId, payload, req['user']);
  }
}
