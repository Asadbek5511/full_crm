import { Module } from '@nestjs/common';
import { TeacherSelfService } from './teacher-self.service';
import { TeacherSelfController } from './teacher-self.controller';

@Module({
  controllers: [TeacherSelfController],
  providers: [TeacherSelfService],
})
export class TeacherSelfModule {}
