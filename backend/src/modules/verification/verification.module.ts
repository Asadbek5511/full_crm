import { Module } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { SmsService } from 'src/common/service/sms.service';

@Module({
  controllers: [VerificationController],
  providers: [VerificationService, SmsService],
  exports: [VerificationService],
})
export class VerificationModule {}
