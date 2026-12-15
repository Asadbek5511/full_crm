import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  lessonId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  teacherId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  studentId: number;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  grade: number;

  @ApiProperty({ example: 'Juda tushunarli dars edi!' })
  @IsString()
  @IsNotEmpty()
  description: string;
}
