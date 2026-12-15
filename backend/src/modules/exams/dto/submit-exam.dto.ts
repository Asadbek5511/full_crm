import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';

export class ExamAnswerDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  questionId: number;

  @ApiProperty({ example: 3, description: 'Tanlangan variant id' })
  @IsInt()
  optionId: number;
}

export class SubmitExamDto {
  @ApiProperty({ type: [ExamAnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExamAnswerDto)
  answers: ExamAnswerDto[];

  @ApiProperty({
    required: false,
    default: 0,
    description: 'Sarflangan vaqt (sekund)',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  time_spent_seconds?: number;
}
