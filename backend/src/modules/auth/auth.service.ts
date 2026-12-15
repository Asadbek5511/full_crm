import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import { OtpCompleteDto, OtpSendDto, OtpVerifyDto } from './dto/otp.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from 'argon2';
import { randomBytes } from 'crypto';
import { GenerateToken } from 'src/core/utils/jwt';
import { Roles, Status } from '@prisma/client';
import { RedisService } from 'src/common/redis/redis.service';
import { VerificationService } from '../verification/verification.service';

/** Kirish kodlari ro'yxatdan o'tish va to'lov kodlaridan alohida saqlanadi. */
const AUTH_OTP_PREFIX = 'auth_';
/** Kod tekshirilgani belgisi — ism so'ralayotgan oraliqda saqlanadi. */
const AUTH_VERIFIED_PREFIX = 'auth_ok_';

@Injectable()
export class AuthService {
  constructor(
    private generateToken: GenerateToken,
    private prisma: PrismaService,
    private redisService: RedisService,
    private verificationService: VerificationService,
  ) {}

  private async buildSession(entity: {
    id: number;
    role: Roles;
    fullname: string;
    email: string;
    contact: string;
    photo: string;
  }) {
    return {
      success: true,
      accessToken: await this.generateToken.generateAccessToken(
        entity.id,
        entity.role,
      ),
      refreshToken: await this.generateToken.generateRefreshToken(
        entity.id,
        entity.role,
      ),
      user: {
        id: entity.id,
        fullname: entity.fullname,
        email: entity.email,
        contact: entity.contact,
        role: entity.role,
        photo: entity.photo,
      },
    };
  }

  /** Rolga qarab foydalanuvchi hali mavjudligini tekshiradi. */
  private async findByRole(id: number, role: Roles) {
    switch (role) {
      case Roles.STUDENT:
        return this.prisma.student.findUnique({ where: { id } });
      case Roles.TEACHER:
        return this.prisma.teacher.findUnique({ where: { id } });
      case Roles.ASSISTANT:
        return this.prisma.assistant.findUnique({ where: { id } });
      default:
        return this.prisma.user.findUnique({ where: { id } });
    }
  }

  async refresh(payload: RefreshDto) {
    let decoded: { id: number; role: Roles };

    try {
      decoded = await this.generateToken.verifyToken(payload.refreshToken);
    } catch {
      throw new UnauthorizedException({
        message: 'Refresh token yaroqsiz yoki muddati tugagan',
        code: 'REFRESH_INVALID',
      });
    }

    // Token yaroqli bo'lsa ham foydalanuvchi o'chirilgan bo'lishi mumkin.
    const exists = await this.findByRole(decoded.id, decoded.role);

    if (!exists) {
      throw new UnauthorizedException({
        message: 'Foydalanuvchi topilmadi',
        code: 'USER_NOT_FOUND',
      });
    }

    return {
      success: true,
      accessToken: await this.generateToken.generateAccessToken(
        decoded.id,
        decoded.role,
      ),
      refreshToken: await this.generateToken.generateRefreshToken(
        decoded.id,
        decoded.role,
      ),
    };
  }

  async register(payload: RegisterDto) {
    const exists = await this.prisma.student.findFirst({
      where: {
        OR: [{ contact: payload.contact }, { email: payload.email }],
      },
    });

    if (exists) {
      throw new ConflictException(
        'Student already exists with this phone number or email!',
      );
    }

    const student = await this.prisma.student.create({
      data: {
        fullname: payload.fullname,
        email: payload.email,
        contact: payload.contact,
        address: payload.address ?? '',
        photo: '',
        password: await argon2.hash(payload.password),
      },
    });

    return this.buildSession(student);
  }

  /* ------------------- telefon + kod orqali kirish -------------------
   * Kursni sotib olish oynasi paroldan foydalanmaydi: raqam kiritiladi,
   * SMS kodi tasdiqlanadi, yangi foydalanuvchidan ism-familiya so'raladi.
   * ------------------------------------------------------------------ */

  /** Kodni yuboradi va raqam allaqachon ro'yxatdan o'tganini bildiradi. */
  async otpSend(payload: OtpSendDto) {
    const student = await this.prisma.student.findFirst({
      where: { contact: payload.contact, status: Status.ACTIVE },
      select: { id: true },
    });

    await this.verificationService.sendOtp(
      { phone: payload.contact },
      AUTH_OTP_PREFIX,
    );

    return { success: true, data: { exists: Boolean(student) } };
  }

  /**
   * Kodni tekshiradi. Mavjud o'quvchiga darrov sessiya beriladi,
   * yangisidan esa `needs_profile` bilan ism-familiya so'raladi.
   */
  async otpVerify(payload: OtpVerifyDto) {
    await this.verificationService.verifyOtp(
      payload.contact,
      payload.otp,
      AUTH_OTP_PREFIX,
    );

    const student = await this.prisma.student.findFirst({
      where: { contact: payload.contact, status: Status.ACTIVE },
    });

    if (student) {
      return { ...(await this.buildSession(student)), needs_profile: false };
    }

    // Kod tekshirilgani belgilanadi — `otpComplete` shu belgiga tayanadi.
    await this.redisService.setRedis(
      AUTH_VERIFIED_PREFIX + payload.contact,
      '1',
    );

    return { success: true, needs_profile: true };
  }

  /** Ism-familiya kelgach o'quvchi yaratiladi va sessiya beriladi. */
  async otpComplete(payload: OtpCompleteDto) {
    const key = AUTH_VERIFIED_PREFIX + payload.contact;
    const verified = await this.redisService.getRedis(key);

    if (!verified) {
      throw new BadRequestException(
        'Confirmation code expired, request a new one!',
      );
    }

    await this.redisService.deleteRedis(key);

    // Kod tekshirilgandan keyin ro'yxatdan o'tib ulgurgan bo'lishi mumkin.
    const exists = await this.prisma.student.findFirst({
      where: { contact: payload.contact, status: Status.ACTIVE },
    });

    if (exists) {
      return this.buildSession(exists);
    }

    const student = await this.prisma.student.create({
      data: {
        fullname: `${payload.lastname.trim()} ${payload.firstname.trim()}`,
        // Telefon orqali kirishda email so'ralmaydi, lekin ustun `unique` —
        // raqamdan o'rin egallovchi qiymat yasaladi, keyin profildan o'zgartiriladi.
        email: `${payload.contact.replace(/\D/g, '')}@phone.itlive`,
        contact: payload.contact,
        address: '',
        photo: '',
        // Parolsiz kirishda ham ustun to'ldirilishi shart — tasodifiy qiymat.
        password: await argon2.hash(randomBytes(24).toString('hex')),
      },
    });

    return this.buildSession(student);
  }

  async loginUser(payload: LoginDto) {
    const existUser = await this.prisma.user.findFirst({
      where: {
        contact: payload.contact,
        status: Status.ACTIVE,
      },
    });

    if (!existUser) {
      throw new NotFoundException(
        'User not found with phone number or password!',
      );
    }

    if (!(await argon2.verify(existUser.password, payload.password))) {
      throw new NotFoundException(
        'User not found with phone number or password!',
      );
    }

    return this.buildSession(existUser);
  }

  async loginTeacher(payload: LoginDto) {
    const existTeacher = await this.prisma.teacher.findFirst({
      where: {
        contact: payload.contact,
        status: Status.ACTIVE,
      },
    });

    if (!existTeacher) {
      throw new NotFoundException(
        'Teacher not found with phone number or password!',
      );
    }

    if (!(await argon2.verify(existTeacher.password, payload.password))) {
      throw new NotFoundException(
        'Teacher not found with phone number or password!',
      );
    }

    return this.buildSession(existTeacher);
  }

  async loginStudent(payload: LoginDto) {
    const existStudent = await this.prisma.student.findFirst({
      where: {
        contact: payload.contact,
        status: Status.ACTIVE,
      },
    });

    if (!existStudent) {
      throw new NotFoundException(
        'Student not found with phone number or password!',
      );
    }

    if (!(await argon2.verify(existStudent.password, payload.password))) {
      throw new NotFoundException(
        'Student not found with phone number or password!',
      );
    }

    return this.buildSession(existStudent);
  }

  async loginAssistant(payload: LoginDto) {
    const existAssistant = await this.prisma.assistant.findFirst({
      where: {
        contact: payload.contact,
        status: Status.ACTIVE,
      },
    });

    if (!existAssistant) {
      throw new NotFoundException(
        'Assistant not found with phone number or password!',
      );
    }

    if (!(await argon2.verify(existAssistant.password, payload.password))) {
      throw new NotFoundException(
        'Assistant not found with phone number or password!',
      );
    }

    return this.buildSession(existAssistant);
  }
}
