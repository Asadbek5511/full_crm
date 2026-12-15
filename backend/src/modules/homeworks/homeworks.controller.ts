import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { HomeworksService } from './homeworks.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/decorators/roles';
import { Roles } from '@prisma/client';
import { RoleGuard } from 'src/common/guards/role.guard';
import {
  buildMulterOptions,
  MAX_VIDEO_SIZE,
  VIDEO_TYPES,
} from '../upload/upload.config';

@ApiBearerAuth()
@Controller('homeworks')
export class HomeworksController {
  constructor(private readonly homeworkService: HomeworksService) {}

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        lessonId: { type: 'number', example: 1 },
        description: { type: 'string' },
        video: {
          type: 'string',
          format: 'binary',
          description: 'Uyga vazifa videosi: mp4, mov, webm',
        },
      },
    },
  })
  // Ustoz vazifaga video biriktiradi — rasm/hujjat emas.
  @UseInterceptors(
    FileInterceptor('video', buildMulterOptions(VIDEO_TYPES, MAX_VIDEO_SIZE)),
  )
  @Post('group/:groupId')
  createHomework(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() payload: CreateHomeworkDto,
    @Req() req: Request,
    @UploadedFile() video?: Express.Multer.File,
  ) {
    return this.homeworkService.createHomework(
      payload,
      req['user'],
      video?.filename,
      groupId,
    );
  }

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('group/:groupId')
  getHomeworkByGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.homeworkService.getHomeworkByGroup(groupId);
  }
}
