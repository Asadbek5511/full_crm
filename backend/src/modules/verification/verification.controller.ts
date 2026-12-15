import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { SendOptDto } from './dto/send-opt.dto';

@ApiTags('verification')
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @ApiOperation({ summary: 'Telefonga tasdiqlash kodi yuborish' })
  @Post('send-otp')
  sendOtp(@Body() payload: SendOptDto) {
    return this.verificationService.sendOtp({
      phone: (payload.contact ?? payload.phone)!,
    });
  }

  /** Eski manzil — frontendda `send-opt` ishlatilgani uchun saqlab qolindi. */
  @ApiOperation({ summary: 'send-otp bilan bir xil (eski manzil)' })
  @Post('send-opt')
  sendOpt(@Body() payload: SendOptDto) {
    return this.sendOtp(payload);
  }
}
