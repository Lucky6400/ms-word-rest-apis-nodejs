import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getEnv } from '@/config/env.js';
import { validate } from '@/shared/middleware/validate.middleware.js';
import type { AuthController } from './auth.controller.js';
import { signInSchema, signUpSchema } from '../dto/auth.dto.js';
import { asyncHandler } from '@/shared/utils/async-handler.js';
import type { AuthenticateMiddleware } from '@/shared/middleware/authenticate.middleware.types.js';

export function createAuthRoutes(
  authController: AuthController,
  authenticate: AuthenticateMiddleware,
): Router {
  const router = Router();
  const { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX } = getEnv();

  const authLimiter = rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
  });

  router.use(authLimiter);

  router.post('/signup', validate(signUpSchema), asyncHandler(authController.signUp));
  router.post('/signin', validate(signInSchema), asyncHandler(authController.signIn));
  router.post('/signout', authenticate, asyncHandler(authController.signOut));
  router.get('/me', authenticate, asyncHandler(authController.me));

  return router;
}
