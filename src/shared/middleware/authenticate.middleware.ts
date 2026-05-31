import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '@/core/errors/app.error.js';
import type { AuthService } from '@/modules/auth/application/auth.service.js';
import type { JwtService } from '@/modules/auth/application/jwt.service.js';

import { asyncHandler } from '@/shared/utils/async-handler.js';
import type { AuthenticateMiddleware } from '@/shared/middleware/authenticate.middleware.types.js';

export function createAuthenticateMiddleware(
  jwtService: JwtService,
  authService: AuthService,
): AuthenticateMiddleware {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const header = req.headers.authorization;
      if (!header?.startsWith('Bearer ')) {
        throw new UnauthorizedError('Missing or invalid authorization header');
      }

      const token = header.slice(7);
      const payload = jwtService.verify(token);
      await authService.validateTokenPayload(payload);

      req.user = {
        id: payload.sub,
        email: payload.email,
        tokenVersion: payload.tokenVersion,
      };
      next();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        next(error);
        return;
      }
      next(new UnauthorizedError('Invalid or expired token'));
    }
  });
}
