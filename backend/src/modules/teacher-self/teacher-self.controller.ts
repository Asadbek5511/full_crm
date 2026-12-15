import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { RolesGuard } from 'src/common/decorators/roles';
import { TeacherSelfService } from './teacher-self.service';
import {
  ChangePasswordDto,
  GradeHomeworkDto,
  SaveAttendanceDto,
  UpdateMentorProfileDto,
} from './dto/mentor.dto';

/**
 * Mentor paneli. `TEACHER` o'z guruhlari bilan ishlaydi, `ASSISTANT` esa shu
 * panelga kiradi-yu, guruhga bog'liq ro'yxatlar unga bo'sh qaytadi — baholash
 * va davomat faqat `TEACHER` uchun ochiq.
 */
@ApiTags('mentor')
@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.TEACHER, Roles.ASSISTANT)
@Controller('mentor')
export class TeacherSelfController {
  constructor(private readonly teacherSelfService: TeacherSelfService) {}

  @ApiOperation({ summary: 'Boshqaruv paneli raqamlari' })
  @Get('overview')
  getOverview(@Req() req: Request) {
    return this.teacherSelfService.getOverview(req['user']);
  }

  @ApiOperation({ summary: 'Mening guruhlarim' })
  @Get('groups')
  getMyGroups(@Req() req: Request) {
    return this.teacherSelfService.getMyGroups(req['user']);
  }

  @ApiOperation({ summary: "Guruhning o'quvchilari" })
  @Get('groups/:groupId/students')
  getGroupStudents(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Req() req: Request,
  ) {
    return this.teacherSelfService.getGroupStudents(groupId, req['user']);
  }

  @ApiOperation({ summary: "Barcha guruhlarimdagi o'quvchilar" })
  @Get('students')
  getMyStudents(@Req() req: Request) {
    return this.teacherSelfService.getMyStudents(req['user']);
  }

  @ApiOperation({ summary: 'Guruhlarimdagi darslar' })
  @Get('lessons')
  getMyLessons(@Req() req: Request) {
    return this.teacherSelfService.getMyLessons(req['user']);
  }

  @ApiOperation({ summary: 'Tekshirish uchun uy vazifalari' })
  @Get('homework-responses')
  getMyHomeworkResponses(@Req() req: Request) {
    return this.teacherSelfService.getMyHomeworkResponses(req['user']);
  }

  @ApiOperation({ summary: `Uy vazifasini baholash — ${Roles.TEACHER}` })
  @RolesGuard(Roles.TEACHER)
  @Post('homework-responses/:responseId/grade')
  gradeHomework(
    @Param('responseId', ParseIntPipe) responseId: number,
    @Body() payload: GradeHomeworkDto,
    @Req() req: Request,
  ) {
    return this.teacherSelfService.gradeHomework(
      responseId,
      payload,
      req['user'],
    );
  }

  @ApiOperation({ summary: 'Darsning saqlangan davomati' })
  @Get('groups/:groupId/lessons/:lessonId/attendance')
  getLessonAttendance(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Req() req: Request,
  ) {
    return this.teacherSelfService.getLessonAttendance(
      groupId,
      lessonId,
      req['user'],
    );
  }

  @ApiOperation({ summary: `Davomatni saqlash — ${Roles.TEACHER}` })
  @RolesGuard(Roles.TEACHER)
  @Put('groups/:groupId/lessons/:lessonId/attendance')
  saveAttendance(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Body() payload: SaveAttendanceDto,
    @Req() req: Request,
  ) {
    return this.teacherSelfService.saveAttendance(
      groupId,
      lessonId,
      payload,
      req['user'],
    );
  }

  @ApiOperation({ summary: 'Mening profilim' })
  @Get('profile')
  getProfile(@Req() req: Request) {
    return this.teacherSelfService.getProfile(req['user']);
  }

  @ApiOperation({ summary: 'Profilni yangilash' })
  @Patch('profile')
  updateProfile(@Body() payload: UpdateMentorProfileDto, @Req() req: Request) {
    return this.teacherSelfService.updateProfile(payload, req['user']);
  }

  @ApiOperation({ summary: 'Parolni almashtirish' })
  @Patch('password')
  changePassword(@Body() payload: ChangePasswordDto, @Req() req: Request) {
    return this.teacherSelfService.changePassword(payload, req['user']);
  }
}
