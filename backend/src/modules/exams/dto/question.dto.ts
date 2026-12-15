import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class QuestionOptionDto {
  @ApiProperty({ example: 'Cascading Style Sheets' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  is_correct: boolean;
}

export class CreateQuestionDto {
  @ApiProperty({ example: 1, description: 'Video dars (CourseLesson) id' })
  @IsInt()
  @IsNotEmpty()
  lessonId: number;

  @ApiProperty({ example: 'CSS qisqartmasi nimani anglatadi?' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({ type: [QuestionOptionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options: QuestionOptionDto[];
}

export class UpdateQuestionDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  text?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({
    required: false,
    type: [QuestionOptionDto],
    description: 'Berilsa, eski variantlar butunlay almashtiriladi',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[];
}
