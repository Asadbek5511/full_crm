import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class RateLessonDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  grade: number;

  @ApiProperty({ example: 'Juda tushunarli dars edi!', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
