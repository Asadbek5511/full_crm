import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/** O'quvchi o'z profilida o'zgartira oladigan maydonlar. */
export class UpdateStudentProfileDto {
  @ApiProperty({ required: false, example: 'Ali Karimov' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  fullname?: string;

  @ApiProperty({ required: false, example: 'Toshkent, Chilonzor' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false, description: 'Yuklangan fayl nomi' })
  @IsOptional()
  @IsString()
  photo?: string;

  @ApiProperty({ required: false, description: 'Dars eslatmalari' })
  @IsOptional()
  @IsBoolean()
  notify_lessons?: boolean;

  @ApiProperty({ required: false, description: 'Vazifa muddatlari' })
  @IsOptional()
  @IsBoolean()
  notify_homework?: boolean;

  @ApiProperty({ required: false, description: 'Baholar' })
  @IsOptional()
  @IsBoolean()
  notify_grades?: boolean;
}

export class ChangeStudentPasswordDto {
  @ApiProperty({ example: 'Student123' })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({ example: 'YangiParol123' })
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  newPassword: string;
}
