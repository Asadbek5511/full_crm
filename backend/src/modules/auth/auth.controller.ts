import { Controller, Post, Body } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import { OtpCompleteDto, OtpSendDto, OtpVerifyDto } from './dto/otp.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: "Public ro'yxatdan o'tish (STUDENT yaratadi)" })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  register(@Body() payload: RegisterDto) {
    return this.authService.register(payload);
  }

  @ApiOperation({ summary: 'Telefonga kirish kodini yuborish (parolsiz oqim)' })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('otp/send')
  otpSend(@Body() payload: OtpSendDto) {
    return this.authService.otpSend(payload);
  }

  @ApiOperation({
    summary: "Kodni tekshirish — mavjud o'quvchiga sessiya beradi",
  })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('otp/verify')
  otpVerify(@Body() payload: OtpVerifyDto) {
    return this.authService.otpVerify(payload);
  }

  @ApiOperation({ summary: "Yangi o'quvchini ism-familiya bilan yakunlash" })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('otp/complete')
  otpComplete(@Body() payload: OtpCompleteDto) {
    return this.authService.otpComplete(payload);
  }

  @ApiOperation({ summary: 'Refresh token orqali yangi access token olish' })
  // Sessiyani tiklash har sahifa ochilganda chaqiriladi — limit kengroq,
  // lekin cheksiz emas (refresh token'ni brute-force qilishning oldini oladi).
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  refresh(@Body() payload: RefreshDto) {
    return this.authService.refresh(payload);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('user')
  loginUser(@Body() payload: LoginDto) {
    return this.authService.loginUser(payload);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('teacher')
  loginTeacher(@Body() payload: LoginDto) {
    return this.authService.loginTeacher(payload);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('student')
  loginStudent(@Body() payload: LoginDto) {
    return this.authService.loginStudent(payload);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('assistant')
  loginAssistant(@Body() payload: LoginDto) {
    return this.authService.loginAssistant(payload);
  }
}
