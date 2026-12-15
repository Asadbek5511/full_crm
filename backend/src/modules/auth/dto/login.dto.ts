import { ApiProperty } from '@nestjs/swagger';
import { IsMobilePhone, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty()
  @IsMobilePhone('uz-UZ')
  contact!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password!: string;
}
