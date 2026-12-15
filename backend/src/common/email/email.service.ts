import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailSevice {
  constructor(private mailerService: MailerService) {}

  /**
   * Yangi foydalanuvchiga login/parolni yuboradi.
   *
   * Chaqiruvchilar (users/teachers/students create) bu metodni `await`
   * qilmaydi, shuning uchun xato bu yerda ushlanishi SHART: aks holda
   * SMTP xatosi "unhandled rejection" bo'lib butun serverni o'chirib
   * qo'yadi (masalan .env dagi USER_PASS bo'sh bo'lsa).
   */
  async sendEmail(email: string, phone: string, password: string) {
    // .env da MAIL_PASS to'ldirilmagan bo'lsa SMTP baribir rad etadi —
    // har safar stack chiqarmasdan bir marta ogohlantiramiz.
    if (!process.env.USER_PASS) {
      Logger.warn(
        `Email yuborilmadi (${email}): .env dagi USER_PASS to'ldirilmagan`,
        'EmailSevice',
      );
      return;
    }

    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Tizimga kirish uchun login/parol!',
        template: 'index',
        context: {
          phone,
          password,
        },
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      Logger.error(`Email yuborilmadi (${email}): ${reason}`, 'EmailSevice');
    }
  }
}
