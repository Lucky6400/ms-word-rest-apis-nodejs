import request from 'supertest';
import type { Application } from 'express';
import { getTestApp } from './test-app.js';
import { parseAuthSuccess } from './api-response.js';

export interface AuthContext {
  user: { id: string; email: string };
  accessToken: string;
}

export async function signUpUser(
  app: Application = getTestApp(),
  overrides: { email?: string; password?: string; name?: string } = {},
): Promise<AuthContext> {
  const email = overrides.email ?? `user-${Date.now()}@test.com`;
  const password = overrides.password ?? 'password123';

  const response = await request(app)
    .post('/api/v1/auth/signup')
    .send({ email, password, name: overrides.name })
    .expect(201);

  const data = parseAuthSuccess(response.body);

  return {
    accessToken: data.accessToken,
    user: data.user,
  };
}

export function authHeader(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
