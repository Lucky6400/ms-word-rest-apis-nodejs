import { beforeEach, describe, expect, it } from 'vitest';
import {
  ConflictError,
  PayloadTooLargeError,
  UnauthorizedError,
} from '@/core/errors/app.error.js';
import { AuthService } from '@/modules/auth/application/auth.service.js';
import { JwtService } from '@/modules/auth/application/jwt.service.js';
import { UserRepository } from '@/modules/auth/infrastructure/user.repository.js';
import { DocumentService } from '@/modules/documents/application/document.service.js';
import { DocumentRepository } from '@/modules/documents/infrastructure/document.repository.js';

describe('AuthService', () => {
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository, new JwtService());

  it('signs up and hashes password', async () => {
    const result = await authService.signUp({
      email: 'auth-unit@test.com',
      password: 'password123',
      name: 'Unit',
    });

    expect(result.accessToken).toBeTruthy();
    expect(result.user.email).toBe('auth-unit@test.com');

    const stored = await userRepository.findByEmail('auth-unit@test.com');
    expect(stored?.passwordHash).toBeTruthy();
    expect(stored?.passwordHash).not.toBe('password123');
  });

  it('rejects duplicate email on signup', async () => {
    await authService.signUp({ email: 'dup@test.com', password: 'password123' });
    await expect(
      authService.signUp({ email: 'dup@test.com', password: 'password123' }),
    ).rejects.toThrow(ConflictError);
  });

  it('signs in with valid credentials', async () => {
    await authService.signUp({ email: 'signin@test.com', password: 'password123' });
    const result = await authService.signIn({
      email: 'signin@test.com',
      password: 'password123',
    });
    expect(result.accessToken).toBeTruthy();
  });

  it('rejects invalid password on signin', async () => {
    await authService.signUp({ email: 'badpass@test.com', password: 'password123' });
    await expect(
      authService.signIn({ email: 'badpass@test.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it('increments tokenVersion on signout', async () => {
    const { user } = await authService.signUp({
      email: 'signout@test.com',
      password: 'password123',
    });
    const before = await userRepository.findById(user.id);
    await authService.signOut(user.id);
    const after = await userRepository.findById(user.id);
    expect(after?.tokenVersion).toBe((before?.tokenVersion ?? 0) + 1);
  });
});

describe('DocumentService', () => {
  const documentService = new DocumentService(new DocumentRepository());
  const authService = new AuthService(new UserRepository(), new JwtService());

  beforeEach(async () => {
    // collections cleared in vitest.setup
  });

  it('creates document with contentByteLength', async () => {
    const { user } = await authService.signUp({
      email: `doc-create-${Date.now()}@test.com`,
      password: 'password123',
    });
    const doc = await documentService.create({
      userId: user.id,
      title: 'Hello',
      contentHtml: '<p>Hi</p>',
    });
    expect(doc.contentByteLength).toBeGreaterThan(0);
    expect(doc.title).toBe('Hello');
  });

  it('rejects oversize content', async () => {
    const { user } = await authService.signUp({
      email: `doc-big-${Date.now()}@test.com`,
      password: 'password123',
    });
    const huge = 'x'.repeat(2000);
    await expect(
      documentService.create({ userId: user.id, contentHtml: huge }),
    ).rejects.toThrow(PayloadTooLargeError);
  });

  it('rejects access to another users document', async () => {
    const userA = await authService.signUp({
      email: `userA-${Date.now()}@test.com`,
      password: 'password123',
    });
    const userB = await authService.signUp({
      email: `userB-${Date.now()}@test.com`,
      password: 'password123',
    });
    const doc = await documentService.create({
      userId: userA.user.id,
      contentHtml: '<p>a</p>',
    });
    await expect(documentService.getById(doc.id, userB.user.id)).rejects.toThrow();
  });
});
