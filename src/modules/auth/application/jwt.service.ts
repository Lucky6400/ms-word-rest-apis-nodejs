import jwt, { type JwtPayload as JwtLibPayload, type SignOptions } from 'jsonwebtoken';
import { getEnv } from '@/config/env.js';
import { UnauthorizedError } from '@/core/errors/app.error.js';
import type { JwtPayload } from '@/modules/auth/domain/auth.types.js';

function parseAccessTokenPayload(decoded: JwtLibPayload | string): JwtPayload {
  if (typeof decoded === 'string') {
    throw new UnauthorizedError('Invalid token payload');
  }

  const { sub, email, tokenVersion } = decoded;

  if (typeof sub !== 'string' || typeof email !== 'string' || typeof tokenVersion !== 'number') {
    throw new UnauthorizedError('Invalid token payload');
  }

  return { sub, email, tokenVersion };
}

export class JwtService {
  sign(payload: JwtPayload): string {
    const { JWT_SECRET, JWT_ACCESS_EXPIRES_IN } = getEnv();
    const options: SignOptions = {
      expiresIn: JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    };
    return jwt.sign(payload, JWT_SECRET, options);
  }

  verify(token: string): JwtPayload {
    const { JWT_SECRET } = getEnv();
    const decoded = jwt.verify(token, JWT_SECRET);
    return parseAccessTokenPayload(decoded);
  }
}
