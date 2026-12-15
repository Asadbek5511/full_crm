import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { SMSSendResponse } from '../types/sms';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private token!: string;

  constructor(private readonly config: ConfigService) {}

  /** Provayder ma'lumotlari faqat muhit o'zgaruvchilaridan olinadi. */
  private credentials() {
    const email = this.config.get<string>('ESKIZ_EMAIL');
    const password = this.config.get<string>('ESKIZ_PASSWORD');

    if (!email || !password) {
      throw new HttpException(
        'SMS provayder sozlanmagan: ESKIZ_EMAIL va ESKIZ_PASSWORD kerak',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return { email, password };
  }

  private readonly $axios = axios.create({
    baseURL: 'https://notify.eskiz.uz/api',
  });

  private async login() {
    // Sozlama xatosi (503) tashqarida tekshiriladi — aks holda quyidagi
    // `catch` uni "Eskiz login failed" (400) ga aylantirib yuboradi.
    const credentials = this.credentials();

    try {
      const { data } = await this.$axios.post<{ data: { token: string } }>(
        '/auth/login',
        credentials,
      );
      this.token = data.data.token;
    } catch (error) {
      throw new HttpException(
        'Eskiz login failed: ' +
          (error?.response?.data?.message || 'Unknown error'),
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  public async sendSMS(message: string, to: string) {
    try {
      if (!this.token) {
        await this.login();
      }

      await this.$axios.post<SMSSendResponse>(
        '/message/sms/send',
        {
          from: this.config.get<string>('ESKIZ_SENDER') ?? '4546',
          message,
          mobile_phone: to.replace(/\s+/g, ''),
          callback_url: '',
        },
        {
          headers: {
            Authorization: 'Bearer ' + this.token,
          },
        },
      );

      return true;
    } catch (error) {
      // Sozlama xatosi va boshqa HTTP xatolar o'z statusi bilan o'tsin.
      if (error instanceof HttpException) throw error;

      this.logger.error(
        `Eskiz: ${error?.response?.status ?? ''} ${JSON.stringify(error?.response?.data ?? error?.message)}`,
      );

      throw new HttpException(
        'SMS yuborishda xatolik: ' +
          (error?.response?.data?.message || 'Unknown error'),
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
