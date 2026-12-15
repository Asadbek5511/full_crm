import { Module } from '@nestjs/common';
import { VerificationModule } from '../verification/verification.module';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PurchaseService } from './purchase.service';
import { PurchaseController } from './purchase.controller';

@Module({
  imports: [VerificationModule],
  controllers: [PaymentsController, PurchaseController],
  providers: [PaymentsService, PurchaseService],
})
export class PaymentsModule {}
