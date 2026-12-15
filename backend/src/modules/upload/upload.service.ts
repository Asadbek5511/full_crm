import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { existsSync, unlinkSync } from 'fs';
import { basename, join } from 'path';
import { UPLOAD_DEST } from './upload.config';

export type UploadedFileInfo = {
  filename: string;
  url: string;
  originalname: string;
  mimetype: string;
  size: number;
};

@Injectable()
export class UploadService {
  private describeOne(file: Express.Multer.File): UploadedFileInfo {
    return {
      filename: file.filename,
      // ServeStaticModule uploads papkasini root'dan beradi.
      url: `/${file.filename}`,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  describe(file: Express.Multer.File) {
    return { success: true, data: this.describeOne(file) };
  }

  describeMany(files: Express.Multer.File[]) {
    return { success: true, data: files.map((f) => this.describeOne(f)) };
  }

  remove(filename: string) {
    // Path traversal himoyasi: faqat fayl nomi qabul qilinadi, papkaga chiqib bo'lmaydi.
    const safe = basename(filename);
    if (safe !== filename || safe.startsWith('.')) {
      throw new BadRequestException('Fayl nomi noto‘g‘ri');
    }

    const path = join(process.cwd(), 'src', 'uploads', safe);
    if (!existsSync(path)) {
      throw new NotFoundException('Fayl topilmadi');
    }

    unlinkSync(path);
    return { success: true, message: 'Fayl o‘chirildi' };
  }
}
