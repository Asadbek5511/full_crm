import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/** Administrator o'z profilida o'zgartira oladigan maydonlar. */
export class UpdateUserProfileDto {
  @ApiProperty({ required: false, example: 'Istamov Xurshid' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  fullname?: string;

  @ApiProperty({ required: false, example: 'Toshkent, Yunusobod' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false, description: 'Yuklangan fayl nomi' })
  @IsOptional()
  @IsString()
  photo?: string;
}

export class ChangeUserPasswordDto {
  @ApiProperty({ example: 'SuperAdmin123' })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({ example: 'YangiParol123' })
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  newPassword: string;
}
