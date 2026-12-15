import { ApiProperty } from '@nestjs/swagger';
import { AttendanceStatus, HomeworkStatus } from '@prisma/client';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/** Bitta o'quvchining bitta darsdagi davomati. */
export class AttendanceMarkDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  studentId: number;

  @ApiProperty({ enum: AttendanceStatus, example: AttendanceStatus.PRESENT })
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}

export class SaveAttendanceDto {
  @ApiProperty({ type: [AttendanceMarkDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceMarkDto)
  marks: AttendanceMarkDto[];
}

/** Uy vazifasini tekshirish natijasi. */
export class GradeHomeworkDto {
  @ApiProperty({ example: 9, minimum: 0, maximum: 10 })
  @IsInt()
  @Min(0)
  @Max(10)
  grade: number;

  @ApiProperty({ example: 'Yaxshi bajarilgan, izohlarga e’tibor bering.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: HomeworkStatus, example: HomeworkStatus.ACCEPTED })
  @IsEnum(HomeworkStatus)
  status: HomeworkStatus;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'Mentor123' })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({ example: 'YangiParol123' })
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  newPassword: string;
}

export class UpdateMentorProfileDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  fullname?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  photo?: string;
}
