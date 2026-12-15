import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import {
  IsDecimal,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  studentId!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  courseId!: number;

  @ApiProperty({ example: '250000' })
  @IsDecimal()
  @IsNotEmpty()
  amount!: Decimal;

  @ApiProperty({ enum: PaymentMethod, required: false })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiProperty({
    enum: PaymentStatus,
    required: false,
    default: PaymentStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;
}
