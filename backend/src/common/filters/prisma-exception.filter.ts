import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/** Prisma xatolarining bizga keraklilari. */
const PRISMA_CODES = {
  UNIQUE: 'P2002',
  FOREIGN_KEY: 'P2003',
  REQUIRED_RELATION: 'P2014',
  NOT_FOUND: 'P2025',
} as const;

/** Postgres darajasidagi kodlar (adapter xatoni shu ko'rinishda beradi). */
const PG_FOREIGN_KEY = new Set(['23503', '23001']);

type PrismaLikeError = {
  code?: string;
  meta?: { target?: string[] | string; field_name?: string };
  cause?: { code?: string; originalCode?: string; message?: string };
  message?: string;
};

/**
 * Prisma xatolarini o'qiladigan javobga aylantiradi.
 *
 * Eng ko'p uchraydigani — bog'liq yozuvi bor satrni o'chirishga urinish:
 * bunda foydalanuvchi 500 o'rniga nima qilish kerakligini ko'radi.
 */
@Catch()
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const error = exception as PrismaLikeError;

    // Nest'ning o'z (HttpException) xatolari bu yerda o'zgarmasligi kerak.
    if (
      typeof (exception as { getStatus?: () => number }).getStatus ===
      'function'
    ) {
      const httpError = exception as {
        getStatus: () => number;
        getResponse: () => unknown;
      };
      return response
        .status(httpError.getStatus())
        .json(httpError.getResponse());
    }

    const pgCode = error.cause?.originalCode ?? error.cause?.code;
    const code = error.code;

    if (
      code === PRISMA_CODES.FOREIGN_KEY ||
      code === PRISMA_CODES.REQUIRED_RELATION ||
      (pgCode && PG_FOREIGN_KEY.has(pgCode))
    ) {
      return response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message:
          "Bu yozuvga bog'langan ma'lumotlar bor (guruh, dars, to'lov va h.k.). " +
          "Avval ularni o'chiring yoki boshqasiga biriktiring.",
      });
    }

    if (code === PRISMA_CODES.UNIQUE) {
      const target = error.meta?.target;
      const field = Array.isArray(target) ? target.join(', ') : target;

      return response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: field
          ? `Bunday ${field} allaqachon mavjud!`
          : 'Bunday yozuv allaqachon mavjud!',
      });
    }

    if (code === PRISMA_CODES.NOT_FOUND) {
      return response.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: 'Yozuv topilmadi!',
      });
    }

    Logger.error(error.message ?? String(exception), 'PrismaExceptionFilter');

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Serverda kutilmagan xatolik',
    });
  }
}
