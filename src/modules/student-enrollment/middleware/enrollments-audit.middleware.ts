import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

import { AuthRequestContext } from '../../auth/interfaces/auth-request-context.interface';
import { AuthRequest } from '../../auth/interfaces/auth-request.interface';

@Injectable()
export class EnrollmentsAuditMiddleware implements NestMiddleware {
  use(request: Request, _response: Response, next: NextFunction): void {
    const typedRequest = request as AuthRequest;

    typedRequest.authContext = {
      requestId: request.header('x-request-id')?.trim() || randomUUID(),
      ip: request.ip || request.socket.remoteAddress || 'unknown',
      userAgent: request.get('user-agent') ?? 'unknown',
      receivedAt: new Date(),
    } satisfies AuthRequestContext;

    next();
  }
}
