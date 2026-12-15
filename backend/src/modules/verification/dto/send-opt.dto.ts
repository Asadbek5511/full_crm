import { ApiProperty } from '@nestjs/swagger';
import { IsMobilePhone, ValidateIf } from 'class-validator';

export class SendOptDto {
  @ApiProperty({ example: '+998901234567', description: 'Telefon raqami' })
  @ValidateIf((o) => !o.phone)
  @IsMobilePhone('uz-UZ')
  contact?: string;

  /** Eski nom — `contact` bilan bir xil, ikkisidan biri yuborilsa yetadi. */
  @ApiProperty({ required: false, example: '+998901234567' })
  @ValidateIf((o) => !o.contact)
  @IsMobilePhone('uz-UZ')
  phone?: string;
}
