import { ApiProperty } from '@nestjs/swagger';
import { IsArray } from 'class-validator';

export class CreateAttendanceDto {
  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsArray()
  studentIds!: number[];
}
