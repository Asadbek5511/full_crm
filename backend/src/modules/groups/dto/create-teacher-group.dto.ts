import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber } from 'class-validator';

export class CreateTeacherGroupDto {
  @ApiProperty()
  @IsNumber()
  groupId!: number;

  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsArray()
  teacherIds!: number[];
}
