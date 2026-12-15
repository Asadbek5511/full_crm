import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { CourseLevel } from '@prisma/client';
import {
  IsDecimal,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCourseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    required: false,
    description: 'Yuklangan fayl nomi (POST /upload/image qaytaradi)',
  })
  @IsOptional()
  @IsString()
  photo?: string;

  @ApiProperty()
  @IsDecimal()
  @IsNotEmpty()
  price: Decimal;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  duration_month: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  duration_hours: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  categoryId?: number;

  @ApiProperty({ required: false, description: 'Kursni olib boradigan mentor' })
  @IsOptional()
  @IsInt()
  teacherId?: number;

  @ApiProperty({
    required: false,
    description: 'Kursga biriktirilgan assistent',
  })
  @IsOptional()
  @IsInt()
  assistantId?: number;

  @ApiProperty({
    required: false,
    description: 'Tanishtiruv videosi (fayl nomi)',
  })
  @IsOptional()
  @IsString()
  intro_video?: string;

  @ApiProperty({ enum: CourseLevel, required: false })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;
}
