import type { UserDto } from './auth.types.js';

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  name?: string;
}

export interface UserRecord {
  _id: string;
  email: string;
  passwordHash: string;
  name?: string;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserRepository {
  create(input: CreateUserInput): Promise<UserRecord>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  incrementTokenVersion(id: string): Promise<UserRecord | null>;
  toDto(record: UserRecord): UserDto;
}
