import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import {
  buildMulterOptions,
  MAX_VIDEO_SIZE,
  VIDEO_TYPES,
} from '../upload/upload.config';
import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { RolesGuard } from 'src/common/decorators/roles';
import { Roles } from '@prisma/client';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Post(':groupId')
  createLesson(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() payload: CreateLessonDto,
    @Req() req: Request,
  ) {
    return this.lessonsService.createLesson(payload, groupId, req['user']);
  }

  @ApiOperation({
    summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Get('/:groupId/all')
  getAllLessonsByGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.lessonsService.getAllLessonsByGroup(groupId);
  }

  @ApiOperation({
    summary: `Dars mavzusini o'zgartirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Patch(':id')
  updateLesson(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateLessonDto,
    @Req() req: Request,
  ) {
    return this.lessonsService.updateLesson(id, payload, req['user']);
  }

  @ApiOperation({
    summary: `Darsga video biriktirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        video: {
          type: 'string',
          format: 'binary',
          description: 'Dars videosi: mp4, mov, webm',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('video', buildMulterOptions(VIDEO_TYPES, MAX_VIDEO_SIZE)),
  )
  @Post(':id/video')
  addVideo(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @UploadedFile() video?: Express.Multer.File,
  ) {
    if (!video) {
      throw new BadRequestException('Video yuborilmadi');
    }

    return this.lessonsService.addVideo(id, video, req['user']);
  }

  @ApiOperation({
    summary: `Dars videosini o'chirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Delete('videos/:videoId')
  removeVideo(
    @Param('videoId', ParseIntPipe) videoId: number,
    @Req() req: Request,
  ) {
    return this.lessonsService.removeVideo(videoId, req['user']);
  }

  @ApiOperation({
    summary: `Darsni o'chirish — ${Roles.ADMIN}, ${Roles.SUPERADMIN}, ${Roles.TEACHER}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN, Roles.TEACHER)
  @Delete(':id')
  removeLesson(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.lessonsService.removeLesson(id, req['user']);
  }
}
