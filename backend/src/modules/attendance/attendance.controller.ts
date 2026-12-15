import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { RolesGuard } from 'src/common/decorators/roles';

@ApiBearerAuth()
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('groups/:groupId/attendance/days')
  getAttendanceDays(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.attendanceService.getAttendanceDays(groupId);
  }

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Post('groups/:groupId/attendance/lessons/:lessonId')
  createAttendance(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() payload: CreateAttendanceDto,
  ) {
    return this.attendanceService.createAttendance(payload, lessonId, groupId);
  }
}
