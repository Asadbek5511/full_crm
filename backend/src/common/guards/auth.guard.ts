import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GenerateToken } from 'src/core/utils/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private generateToken: GenerateToken) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header = req.headers.authorization;

    if (!header) {
      throw new UnauthorizedException({
        message: 'Token yuborilmadi',
        code: 'NO_TOKEN',
      });
    }

    const token = header.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException({
        message: 'Token formati noto‘g‘ri',
        code: 'BAD_TOKEN',
      });
    }

    try {
      req['user'] = await this.generateToken.verifyToken(token);
      return true;
    } catch (error) {
      // Muddati tugagan token bilan yaroqsiz tokenni ajratamiz — frontend
      // faqat birinchi holatda refresh qilishga urinadi.
      const expired = error?.name === 'TokenExpiredError';

      throw new UnauthorizedException({
        message: expired ? 'Token muddati tugagan' : 'Token yaroqsiz',
        code: expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
      });
    }
  }
}
