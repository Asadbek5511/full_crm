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

export class CreateAssistantDto {
  @ApiProperty({ example: 'Aziza Yoldosheva' })
  @IsString()
  @IsNotEmpty()
  fullname!: string;

  @ApiProperty({ example: 'assistant@itlive.uz' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ')
  contact!: string;

  @ApiProperty({ example: 'Toshkent', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'assistant123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(20)
  password!: string;
}
