import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { RolesGuard } from 'src/common/decorators/roles';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { CreateTeacherGroupDto } from '../dto/create-teacher-group.dto';
import { TeacherGroupService } from './teacher-group.service';

@ApiTags('groups')
@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
@Controller('teacher-group')
export class TeacherGroupController {
  constructor(private readonly teacherGroupService: TeacherGroupService) {}

  @ApiOperation({
    summary: `Mentorni guruhga biriktirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}`,
  })
  @Post()
  createTeacherGroup(@Body() payload: CreateTeacherGroupDto) {
    return this.teacherGroupService.createTeacherGroup(payload);
  }
}
