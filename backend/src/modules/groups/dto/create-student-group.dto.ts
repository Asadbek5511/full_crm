import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber } from 'class-validator';

export class CreateStudentGroupDto {
  @ApiProperty()
  @IsNumber()
  groupId!: number;

  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsArray()
  studentIds!: number[];
}
