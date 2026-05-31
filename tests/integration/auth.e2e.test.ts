import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { getTestApp } from '../setup/test-app.js';
import { authHeader, signUpUser } from '../setup/helpers.js';
import { parseApiError, parseAuthSuccess, parseUserSuccess } from '../setup/api-response.js';

describe('Auth API E2E', () => {
  const app = getTestApp();

  it('completes signup, signin, me, signout lifecycle', async () => {
    const email = `lifecycle-${Date.now()}@test.com`;
    const password = 'password123';

    const signup = await request(app)
      .post('/api/v1/auth/signup')
      .send({ email, password, name: 'Test' })
      .expect(201);

    const signupData = parseAuthSuccess(signup.body);
    expect(signupData.accessToken).toBeTruthy();
    expect(signupData.user.email).toBe(email);
    expect(signupData.user.passwordHash).toBeUndefined();

    const signin = await request(app)
      .post('/api/v1/auth/signin')
      .send({ email, password })
      .expect(200);

    const signinData = parseAuthSuccess(signin.body);
    const token = signinData.accessToken;

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set(authHeader(token))
      .expect(200);

    const meData = parseUserSuccess(me.body);
    expect(meData.email).toBe(email);

    await request(app).post('/api/v1/auth/signout').set(authHeader(token)).expect(204);

    await request(app).get('/api/v1/auth/me').set(authHeader(token)).expect(401);
  });

  it('returns 409 for duplicate signup', async () => {
    const email = `dup-${Date.now()}@test.com`;
    await signUpUser(app, { email, password: 'password123' });
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({ email, password: 'password123' })
      .expect(409);
    expect(parseApiError(res.body).code).toBe('CONFLICT');
  });

  it('returns 401 for wrong password', async () => {
    const email = `wrong-${Date.now()}@test.com`;
    await signUpUser(app, { email, password: 'password123' });
    const res = await request(app)
      .post('/api/v1/auth/signin')
      .send({ email, password: 'wrongpassword' })
      .expect(401);
    expect(parseApiError(res.body).code).toBe('UNAUTHORIZED');
  });
});
