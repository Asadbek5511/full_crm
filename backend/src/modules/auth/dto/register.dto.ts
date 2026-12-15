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

export class RegisterDto {
  @ApiProperty({ example: 'Rizoqulov Daler' })
  @IsString()
  @IsNotEmpty()
  fullname!: string;

  @ApiProperty({ example: 'student@gmail.com' })
  @IsString()
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ')
  contact!: string;

  @ApiProperty({ example: 'Toshkent', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'student123' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @MinLength(6)
  password!: string;
}
