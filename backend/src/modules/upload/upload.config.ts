import { UnsupportedMediaTypeException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomBytes } from 'crypto';

/** ServeStaticModule shu papkani root sifatida beradi, ya'ni fayl `/<filename>` da ochiladi. */
export const UPLOAD_DEST = './src/uploads';

export const IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'svg', 'webp', 'gif'];
export const DOCUMENT_TYPES = [
  'pdf',
  'zip',
  'rar',
  '7z',
  'doc',
  'docx',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
  'txt',
  'md',
  'msword',
  'plain',
  'octet-stream',
];

/** Dars va uy vazifasi videolari — mimetype `video/quicktime` bo'lsa ham `.mov` o'tadi. */
export const VIDEO_TYPES = ['mp4', 'mov', 'quicktime', 'webm'];

/** Uy vazifasi kabi joylarda rasm ham, hujjat ham qabul qilinadi. */
export const ALL_FILE_TYPES = [...IMAGE_TYPES, ...DOCUMENT_TYPES];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
/** Video fayllar kattaroq bo'ladi, shuning uchun alohida chegara. */
export const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200 MB

/**
 * Fayl nomini xavfsiz generatsiya qiladi.
 * Date.now() yetarli emas — bir vaqtda yuklangan ikki fayl bir-birini yozib yuboradi.
 */
export function safeFilename(originalname: string, mimetype: string) {
  const fromName = extname(originalname).replace('.', '').toLowerCase();
  const ext = fromName || mimetype.split('/')[1] || 'bin';
  return `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
}

export function buildMulterOptions(
  allowed: string[],
  maxSize: number = MAX_FILE_SIZE,
) {
  return {
    storage: diskStorage({
      destination: UPLOAD_DEST,
      filename: (_req, file, cb) =>
        cb(null, safeFilename(file.originalname, file.mimetype)),
    }),
    limits: { fileSize: maxSize },
    fileFilter: (
      _req: unknown,
      file: Express.Multer.File,
      cb: (error: Error | null, acceptFile: boolean) => void,
    ) => {
      const subtype = file.mimetype.split('/')[1]?.toLowerCase();
      const ext = extname(file.originalname).replace('.', '').toLowerCase();

      if (!allowed.includes(subtype) && !allowed.includes(ext)) {
        return cb(
          new UnsupportedMediaTypeException(
            `Ruxsat etilgan turlar: ${allowed.join(', ')}`,
          ),
          false,
        );
      }

      cb(null, true);
    },
  };
}
