import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

import { AuthRequestContext } from '../interfaces/auth-request-context.interface';
import { AuthRequest } from '../interfaces/auth-request.interface';

@Injectable()
export class AuthAuditMiddleware implements NestMiddleware {
  use(request: Request, _response: Response, next: NextFunction): void {
    const typedRequest = request as AuthRequest;
    const requestId = request.header('x-request-id')?.trim() || randomUUID();
    const sourceIp = request.ip || request.socket.remoteAddress || 'unknown';

    typedRequest.authContext = {
      requestId,
      ip: sourceIp,
      userAgent: request.get('user-agent') ?? 'unknown',
      receivedAt: new Date(),
    } satisfies AuthRequestContext;

    next();
  }
}
