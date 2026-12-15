import { ApiProperty } from '@nestjs/swagger';
import { IsMobilePhone, IsNotEmpty, IsString, Length } from 'class-validator';

/** Telefon raqamga tasdiqlash kodi yuborish. */
export class OtpSendDto {
  @ApiProperty({ example: '+998901234567' })
  @IsMobilePhone('uz-UZ')
  contact!: string;
}

/** Yuborilgan kodni tekshirish. */
export class OtpVerifyDto {
  @ApiProperty({ example: '+998901234567' })
  @IsMobilePhone('uz-UZ')
  contact!: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  @IsNotEmpty()
  otp!: string;
}

/** Kod tasdiqlangach — yangi o'quvchining ismi va familiyasi. */
export class OtpCompleteDto {
  @ApiProperty({ example: '+998901234567' })
  @IsMobilePhone('uz-UZ')
  contact!: string;

  @ApiProperty({ example: 'Daler' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 60)
  firstname!: string;

  @ApiProperty({ example: 'Rizoqulov' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 60)
  lastname!: string;
}
