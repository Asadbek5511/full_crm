import { ApiProperty } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import { Status } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateAssistantDto } from './create-assistant.dto';

export class UpdateAssistantDto extends PartialType(CreateAssistantDto) {
  @ApiProperty({ enum: Status, required: false })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}
