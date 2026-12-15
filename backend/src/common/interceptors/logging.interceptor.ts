import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';

/** Har bir so'rov: usul, yo'l, status va davomiylik. */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<
      Request & { user?: { id: number; role: string } }
    >();
    const started = Date.now();

    return next.handle().pipe(
      tap(() => {
        const status = http.getResponse<{ statusCode: number }>().statusCode;
        const actor = request.user
          ? `${request.user.role}#${request.user.id}`
          : 'guest';

        this.logger.log(
          `${request.method} ${request.url} ${status} ${Date.now() - started}ms (${actor})`,
        );
      }),
    );
  }
}
