import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateLessonDto {
  @ApiProperty()
  @IsString()
  topic: string;
}
