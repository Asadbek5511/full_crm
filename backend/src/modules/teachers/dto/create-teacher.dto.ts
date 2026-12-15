import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateTeacherDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fullname: string;

  /** Admin paneli mentor qo'shishda email so'ramaydi — raqamdan yasaladi. */
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsPhoneNumber('UZ')
  contact: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @MinLength(6)
  password: string;

  /* ---- "Mentor haqida qisqacha ma'lumot" bloki ---- */

  @ApiProperty({ required: false, example: '3 yil' })
  @IsOptional()
  @IsString()
  experience?: string;

  @ApiProperty({ required: false, example: 'Full-stack software engineer' })
  @IsOptional()
  @IsString()
  profession?: string;

  @ApiProperty({ required: false, example: 'https://example.uz' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  /* ---- "Ijtimoiy tarmoqlar" bloki ---- */

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  facebook?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  telegram?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  linkedin?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  instagram?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  github?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  portfolio?: string;
}
