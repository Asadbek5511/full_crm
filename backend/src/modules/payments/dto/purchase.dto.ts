import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class InitiatePurchaseDto {
  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.PAYME })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;
}

export class ConfirmPurchaseDto {
  @ApiProperty({
    required: false,
    example: '123456',
    description: `${PaymentMethod.UZCARD} orqali to'lovda SMS kodi`,
  })
  @IsOptional()
  @IsString()
  @Length(4, 6)
  otp?: string;
}

/** To'lov provayderi yuboradigan tasdiq — imzo header'da keladi. */
export class ProviderCallbackDto {
  @ApiProperty({ example: 12 })
  @IsInt()
  @Type(() => Number)
  paymentId: number;

  @ApiProperty({ example: 'PAYME-6512aa' })
  @IsString()
  @IsNotEmpty()
  transactionId: string;

  @ApiProperty({ example: '4500000' })
  @IsNumberString()
  amount: string;
}
