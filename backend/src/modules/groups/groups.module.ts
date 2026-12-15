import { Module } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { GroupsController } from './groups.controller';
import { StudentGroupController } from './student-group/student-group.controller';
import { StudentGroupService } from './student-group/student-group.service';
import { TeacherGroupService } from './teacher-group/teacher-group.service';
import { TeacherGroupController } from './teacher-group/teacher-group.controller';

@Module({
  controllers: [
    GroupsController,
    StudentGroupController,
    TeacherGroupController,
  ],
  providers: [GroupsService, StudentGroupService, TeacherGroupService],
})
export class GroupsModule {}
