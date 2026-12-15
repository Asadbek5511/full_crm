import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { RolesGuard } from 'src/common/decorators/roles';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { ExamsService } from './exams.service';

@ApiTags('exams')
@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  /* --------------------------- savollar (admin) --------------------------- */

  @ApiOperation({
    summary: `Dars savollari (to'g'ri javob bilan) — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @ApiQuery({ name: 'lessonId', required: false, type: Number })
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('questions')
  findQuestions(@Query('lessonId') lessonId?: number) {
    return this.examsService.findQuestions(
      lessonId ? Number(lessonId) : undefined,
    );
  }

  @ApiOperation({
    summary: `Savol qo'shish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Post('questions')
  createQuestion(@Body() dto: CreateQuestionDto) {
    return this.examsService.createQuestion(dto);
  }

  @ApiOperation({
    summary: `Savolni tahrirlash — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Patch('questions/:id')
  updateQuestion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.examsService.updateQuestion(id, dto);
  }

  @ApiOperation({
    summary: `Savolni o'chirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Delete('questions/:id')
  removeQuestion(@Param('id', ParseIntPipe) id: number) {
    return this.examsService.removeQuestion(id);
  }

  /* ---------------------------- natijalar jadval --------------------------- */

  @ApiOperation({
    summary: `Test natijalari — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'sectionId', required: false, type: Number })
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('results')
  findResults(
    @Query('search') search?: string,
    @Query('sectionId') sectionId?: number,
  ) {
    return this.examsService.findResults({
      search,
      sectionId: sectionId ? Number(sectionId) : undefined,
    });
  }

  /* -------------------------- imtihon (o'quvchi) -------------------------- */

  @ApiOperation({
    summary: "Bo'lim imtihoni — sotib olingan kursda, to'g'ri javobsiz",
  })
  @RolesGuard(Roles.STUDENT, Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('sections/:sectionId')
  getSectionExam(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Req() req: Request,
  ) {
    return this.examsService.getSectionExam(sectionId, req['user']);
  }

  @ApiOperation({ summary: `Imtihonni topshirish — ${Roles.STUDENT}` })
  @RolesGuard(Roles.STUDENT)
  @Post('sections/:sectionId/submit')
  submitSectionExam(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() dto: SubmitExamDto,
    @Req() req: Request,
  ) {
    return this.examsService.submitSectionExam(sectionId, dto, req['user']);
  }
}
