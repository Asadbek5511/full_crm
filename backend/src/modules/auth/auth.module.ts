import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from 'src/core/database/prisma.module';
import { GenerateToken } from 'src/core/utils/jwt';
import { VerificationModule } from '../verification/verification.module';

@Module({
  imports: [PrismaModule, VerificationModule],
  controllers: [AuthController],
  providers: [AuthService, GenerateToken],
})
export class AuthModule {}
