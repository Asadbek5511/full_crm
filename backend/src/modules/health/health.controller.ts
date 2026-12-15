import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from 'src/core/database/prisma.service';

/**
 * Konteyner orkestratori (Docker healthcheck, k8s probe) shu endpointni
 * so'raydi. Baza bilan aloqa uzilgan bo'lsa 500 qaytadi — shunda konteyner
 * "unhealthy" deb belgilanadi va trafik yuborilmaydi.
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly startedAt = Date.now();

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @SkipThrottle()
  @ApiOperation({ summary: 'Servis va baza holati' })
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      success: true,
      data: {
        status: 'ok',
        database: 'up',
        uptime_seconds: Math.floor((Date.now() - this.startedAt) / 1000),
        timestamp: new Date().toISOString(),
      },
    };
  }
}
