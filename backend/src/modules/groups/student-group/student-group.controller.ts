import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { RolesGuard } from 'src/common/decorators/roles';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { CreateStudentGroupDto } from '../dto/create-student-group.dto';
import { StudentGroupService } from './student-group.service';

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
@Controller('student-group')
export class StudentGroupController {
  constructor(private readonly studentGroupService: StudentGroupService) {}

  @ApiOperation({
    summary: `O'quvchini guruhga qo'shish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}`,
  })
  @Post()
  createStudentGroup(@Body() payload: CreateStudentGroupDto) {
    return this.studentGroupService.createStudentGroup(payload);
  }
}
