import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client!: Redis;

  /**
   * Manzil muhitdan olinadi. Docker'da servis nomi ishlatiladi
   * (`REDIS_HOST=redis`), eski `HOST` o'zgaruvchisi moslik uchun qoladi.
   */
  onModuleInit() {
    const url = process.env.REDIS_URL;

    this.client = url
      ? new Redis(url)
      : new Redis({
          host: process.env.REDIS_HOST || process.env.HOST || 'localhost',
          port: Number(process.env.REDIS_PORT ?? 6379),
        });

    this.client.on('error', (error) =>
      Logger.error(`Redis: ${error.message}`, RedisService.name),
    );
  }

  async onModuleDestroy() {
    await this.client?.quit().catch(() => undefined);
  }

  async setRedis(key: string, value: string) {
    await this.client.set(key, value, 'EX', 120);
  }

  async getRedis(key: string) {
    return this.client.get(key);
  }

  async deleteRedis(key: string) {
    await this.client.del(key);
  }
}
