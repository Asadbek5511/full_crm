import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({ example: 'Izohning yangilangan matni' })
  @IsString()
  @IsNotEmpty()
  text: string;
}
