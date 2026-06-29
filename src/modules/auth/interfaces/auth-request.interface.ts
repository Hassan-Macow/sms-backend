import { Request } from 'express';

import { AuthRequestContext } from './auth-request-context.interface';
import { AuthenticatedUser } from './authenticated-user.interface';

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
  authContext?: AuthRequestContext;
}
