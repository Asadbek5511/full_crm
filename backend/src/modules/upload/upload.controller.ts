import {
  BadRequestException,
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { UploadService } from './upload.service';
import {
  buildMulterOptions,
  DOCUMENT_TYPES,
  IMAGE_TYPES,
  MAX_VIDEO_SIZE,
  VIDEO_TYPES,
} from './upload.config';

// Kurs intro videosi ham shu endpoint orqali yuklanadi.
const ALL_TYPES = [...IMAGE_TYPES, ...DOCUMENT_TYPES, ...VIDEO_TYPES];

const singleFileBody = {
  schema: {
    type: 'object',
    properties: { file: { type: 'string', format: 'binary' } },
  },
};

@ApiTags('upload')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @ApiOperation({ summary: 'Bitta fayl yuklash (rasm yoki hujjat)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(singleFileBody)
  @Post()
  @UseInterceptors(
    FileInterceptor('file', buildMulterOptions(ALL_TYPES, MAX_VIDEO_SIZE)),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Fayl yuborilmadi');
    return this.uploadService.describe(file);
  }

  @ApiOperation({ summary: 'Faqat rasm yuklash (avatar, kurs muqovasi)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(singleFileBody)
  @Post('image')
  @UseInterceptors(FileInterceptor('file', buildMulterOptions(IMAGE_TYPES)))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Fayl yuborilmadi');
    return this.uploadService.describe(file);
  }

  @ApiOperation({ summary: 'Bir nechta fayl yuklash (maksimum 10 ta)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
    },
  })
  @Post('many')
  @UseInterceptors(FilesInterceptor('files', 10, buildMulterOptions(ALL_TYPES)))
  uploadMany(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length) throw new BadRequestException('Fayl yuborilmadi');
    return this.uploadService.describeMany(files);
  }

  @ApiOperation({ summary: 'Yuklangan faylni o‘chirish' })
  @Delete(':filename')
  remove(@Param('filename') filename: string) {
    return this.uploadService.remove(filename);
  }
}
