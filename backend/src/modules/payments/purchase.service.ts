import { createHmac, timingSafeEqual } from 'crypto';
import {
  BadRequestException,
  ServiceUnavailableException,
  UnauthorizedException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentMethod, PaymentStatus, Roles } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';
import { VerificationService } from '../verification/verification.service';
import {
  ConfirmPurchaseDto,
  InitiatePurchaseDto,
  ProviderCallbackDto,
} from './dto/purchase.dto';

type CurrentUser = { id: number; role: Roles };

/** To'lov kodlari ro'yxatdan o'tish kodlaridan alohida saqlanadi. */
const PURCHASE_OTP_PREFIX = 'purchase_';

/**
 * O'quvchining kurs sotib olish oqimi. `Payment` yozuvi PENDING holatda
 * yaratiladi, tasdiqlangach PAID bo'ladi — "Mening kurslarim" aynan PAID
 * to'lovlar bo'yicha ishlaydi.
 */
@Injectable()
export class PurchaseService {
  constructor(
    private prisma: PrismaService,
    private verificationService: VerificationService,
  ) {}

  /** O'quvchining o'z to'lovlari tarixi. */
  async findMy(currentUser: CurrentUser) {
    const data = await this.prisma.payment.findMany({
      where: { studentId: currentUser.id },
      orderBy: { id: 'desc' },
      include: { course: { select: { id: true, name: true } } },
    });

    return { success: true, data };
  }

  async initiate(
    courseId: number,
    payload: InitiatePurchaseDto,
    currentUser: CurrentUser,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    const paid = await this.prisma.payment.findFirst({
      where: {
        courseId,
        studentId: currentUser.id,
        status: PaymentStatus.PAID,
      },
    });

    if (paid) {
      throw new BadRequestException('This course has already been purchased!');
    }

    // Tugallanmagan to'lov bo'lsa yangisini yaratmaymiz — mavjudini qayta ishlatamiz.
    const pending = await this.prisma.payment.findFirst({
      where: {
        courseId,
        studentId: currentUser.id,
        status: PaymentStatus.PENDING,
      },
    });

    const payment = pending
      ? await this.prisma.payment.update({
          where: { id: pending.id },
          data: { method: payload.method, amount: course.price },
        })
      : await this.prisma.payment.create({
          data: {
            courseId,
            studentId: currentUser.id,
            amount: course.price,
            method: payload.method,
            status: PaymentStatus.PENDING,
          },
        });

    // Karta orqali to'lovda telefonga tasdiqlash kodi yuboriladi.
    if (payload.method === PaymentMethod.UZCARD) {
      const student = await this.prisma.student.findUnique({
        where: { id: currentUser.id },
        select: { contact: true },
      });

      await this.verificationService.sendOtp(
        { phone: student!.contact },
        PURCHASE_OTP_PREFIX,
      );
    }

    const amount = Number(course.price);

    return {
      success: true,
      message: 'Purchase initiated successfully!',
      data: {
        ...payment,
        payment_url:
          payload.method === PaymentMethod.PAYME
            ? this.paymeLink(payment.id, amount)
            : payload.method === PaymentMethod.CLICK
              ? this.clickLink(payment.id, amount)
              : null,
        needs_otp: payload.method === PaymentMethod.UZCARD,
      },
    };
  }

  /**
   * To'lovni tasdiqlash. Naqd pulni faqat administrator tasdiqlaydi
   * (`PATCH /payments/:id`), Payme/Click esa haqiqiy hayotda provayder
   * callback'i orqali keladi — bu yerda soddalashtirilgan tasdiq.
   */
  async confirm(
    paymentId: number,
    payload: ConfirmPurchaseDto,
    currentUser: CurrentUser,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { student: { select: { contact: true } } },
    });

    if (!payment || payment.studentId !== currentUser.id) {
      throw new NotFoundException('Payment not found with this id!');
    }

    if (payment.status === PaymentStatus.PAID) {
      return {
        success: true,
        message: 'Payment already confirmed!',
        data: payment,
      };
    }

    if (payment.status === PaymentStatus.CANCELLED) {
      throw new BadRequestException('This payment has been cancelled!');
    }

    if (payment.method === PaymentMethod.CASH) {
      throw new BadRequestException(
        'Cash payments can only be confirmed by an administrator!',
      );
    }

    // Payme/Click to'lovi provayder callback'i orqali tasdiqlanadi — mijoz
    // so'rovi bilan PAID qilib bo'lmaydi (aks holda kursni bepul ochish mumkin).
    if (
      payment.method === PaymentMethod.PAYME ||
      payment.method === PaymentMethod.CLICK
    ) {
      throw new BadRequestException(
        'This payment is confirmed by the payment provider callback!',
      );
    }

    if (payment.method === PaymentMethod.UZCARD) {
      if (!payload.otp) {
        throw new BadRequestException('Confirmation code is required!');
      }

      await this.verificationService.verifyOtp(
        payment.student.contact,
        payload.otp,
        PURCHASE_OTP_PREFIX,
      );
    }

    const confirmed = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.PAID,
        paid_at: new Date(),
        transaction_id: `TXN-${Date.now()}`,
      },
      include: { course: { select: { id: true, name: true } } },
    });

    return {
      success: true,
      message: 'Payment confirmed successfully!',
      data: confirmed,
    };
  }

  /**
   * Provayder callback'i. Imzo `HMAC-SHA256(paymentId:transactionId:amount)`
   * bo'yicha tekshiriladi — kalit muhitdan olinadi, kalit yo'q bo'lsa
   * endpoint umuman ishlamaydi.
   */
  async providerCallback(
    provider: 'payme' | 'click',
    payload: ProviderCallbackDto,
    signature?: string,
  ) {
    const secret =
      provider === 'payme'
        ? process.env.PAYME_MERCHANT_KEY
        : process.env.CLICK_SECRET_KEY;

    if (!secret) {
      throw new ServiceUnavailableException(
        `${provider.toUpperCase()} kaliti sozlanmagan`,
      );
    }

    if (!signature) {
      throw new UnauthorizedException('Signature header is required!');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { id: payload.paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found with this id!');
    }

    const expected = createHmac('sha256', secret)
      .update(`${payload.paymentId}:${payload.transactionId}:${payload.amount}`)
      .digest('hex');

    // Doimiy vaqtli solishtirish — imzoni bit-bit taxmin qilishning oldini oladi.
    const provided = Buffer.from(signature, 'utf8');
    const valid =
      provided.length === Buffer.byteLength(expected) &&
      timingSafeEqual(provided, Buffer.from(expected, 'utf8'));

    if (!valid) {
      throw new UnauthorizedException('Invalid signature!');
    }

    if (Number(payment.amount) !== Number(payload.amount)) {
      throw new BadRequestException('Amount mismatch!');
    }

    if (payment.status === PaymentStatus.PAID) {
      return { success: true, message: 'Payment already confirmed!' };
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.PAID,
        paid_at: new Date(),
        transaction_id: payload.transactionId,
      },
    });

    return { success: true, message: 'Payment confirmed by provider!' };
  }

  /** Payme summani tiyinlarda kutadi (so'm * 100). */
  private paymeLink(paymentId: number, amount: number) {
    const params = [
      `m=${process.env.PAYME_MERCHANT_ID ?? ''}`,
      `ac.payment_id=${paymentId}`,
      `a=${amount * 100}`,
      `c=${process.env.APP_RETURN_URL ?? ''}`,
    ].join(';');

    return `https://checkout.paycom.uz/${Buffer.from(params).toString('base64')}`;
  }

  private clickLink(paymentId: number, amount: number) {
    const params = new URLSearchParams({
      service_id: process.env.CLICK_SERVICE_ID ?? '',
      merchant_id: process.env.CLICK_MERCHANT_ID ?? '',
      amount: String(amount),
      transaction_param: String(paymentId),
      return_url: process.env.APP_RETURN_URL ?? '',
    });

    return `https://my.click.uz/services/pay?${params.toString()}`;
  }
}
