import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  courseId: number;

  @ApiProperty({ example: 'Kurs juda tushunarli tushuntirilgan' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({
    required: false,
    description: "Javob yozilayotgan izoh id — bo'sh qoldirilsa oddiy izoh",
  })
  @IsOptional()
  @IsInt()
  parentId?: number;
}
