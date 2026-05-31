import bcrypt from 'bcryptjs';
import { getEnv } from '@/config/env.js';
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '@/core/errors/app.error.js';
import type { AuthTokensResult, UserDto } from '../domain/auth.types.js';
import type { IUserRepository } from '../domain/user.repository.interface.js';
import { JwtService } from './jwt.service.js';

export interface SignUpInput {
  email: string;
  password: string;
  name?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async signUp(input: SignUpInput): Promise<AuthTokensResult> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const passwordHash = await this.hashPassword(input.password);
    const user = await this.userRepository.create({
      email: input.email,
      passwordHash,
      name: input.name,
    });

    return this.buildAuthResult(user);
  }

  async signIn(input: SignInInput): Promise<AuthTokensResult> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.buildAuthResult(user);
  }

  async signOut(userId: string): Promise<void> {
    const updated = await this.userRepository.incrementTokenVersion(userId);
    if (!updated) {
      throw new NotFoundError('User not found');
    }
  }

  async getMe(userId: string): Promise<UserDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return this.userRepository.toDto(user);
  }

  async validateTokenPayload(
    payload: { sub: string; tokenVersion: number },
  ): Promise<void> {
    const user = await this.userRepository.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      throw new UnauthorizedError('Session expired or invalid');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    const { BCRYPT_ROUNDS } = getEnv();
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  private buildAuthResult(user: {
    _id: string;
    email: string;
    tokenVersion: number;
    name?: string;
    createdAt: Date;
    updatedAt: Date;
  }): AuthTokensResult {
    const accessToken = this.jwtService.sign({
      sub: user._id,
      email: user.email,
      tokenVersion: user.tokenVersion,
    });
    return {
      user: this.userRepository.toDto(user as Parameters<IUserRepository['toDto']>[0]),
      accessToken,
    };
  }
}
