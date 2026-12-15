import { ApiProperty } from '@nestjs/swagger';
import { WeekDays } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateGroupDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: WeekDays, isArray: true })
  @IsArray()
  @IsEnum(WeekDays, { each: true })
  week_days!: WeekDays[];

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  start_time!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  start_date!: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  courseId!: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  roomId!: number;

  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  students?: number[];

  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  teachers?: number[];

  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  assistants?: number[];
}
