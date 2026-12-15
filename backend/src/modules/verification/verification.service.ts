import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { RedisService } from 'src/common/redis/redis.service';
import { generateOtp } from 'src/core/utils/random';
import { SmsService } from 'src/common/service/sms.service';

@Injectable()
export class VerificationService {
  constructor(
    private redisService: RedisService,
    private smsService: SmsService,
  ) {}

  private getMessage(otp: string) {
    return `Fixoo platformasidan ro'yxatdan o'tish uchun tasdiqlash kodi: ${otp}. Kodni hech kimga bermang`;
  }

  /**
   * Tasdiqlash kodini yuboradi. `prefix` — kod qaysi amal uchun ekanini
   * ajratadi (ro'yxatdan o'tish, to'lov va h.k.), shu bilan bir raqamga
   * bir vaqtda bir nechta kod yuborilishi mumkin.
   */
  async sendOtp(payload: { phone: string }, prefix = 'reg_') {
    const { phone } = payload;
    const key = prefix + phone;
    const session = await this.redisService.getRedis(key);
    if (session) {
      throw new HttpException(
        'Code already sent to user!',
        HttpStatus.BAD_REQUEST,
      );
    }

    const otp = generateOtp();
    await this.redisService.setRedis(key, otp);

    await this.smsService.sendSMS(this.getMessage(otp), phone);
    return { message: 'Confirmation code sent!' };
  }

  /** Kodni tekshiradi va ishlatilgan kodni Redis'dan o'chiradi. */
  async verifyOtp(phone: string, otp: string, prefix = 'reg_') {
    const key = prefix + phone;
    const saved = await this.redisService.getRedis(key);

    if (!saved) {
      throw new HttpException(
        'Confirmation code expired, request a new one!',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (saved !== otp) {
      throw new HttpException(
        'Confirmation code is incorrect!',
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.redisService.deleteRedis(key);
    return true;
  }
}
