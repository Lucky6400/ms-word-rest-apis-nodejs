import type {
  CreateUserInput,
  IUserRepository,
  UserRecord,
} from '../domain/user.repository.interface.js';
import type { UserDto } from '../domain/auth.types.js';
import { UserModel } from './user.model.js';

export class UserRepository implements IUserRepository {
  async create(input: CreateUserInput): Promise<UserRecord> {
    const doc = await UserModel.create({
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      name: input.name,
    });
    return this.toRecord(doc);
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .exec();
    return doc ? this.toRecord(doc) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findById(id).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async incrementTokenVersion(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findByIdAndUpdate(
      id,
      { $inc: { tokenVersion: 1 } },
      { returnDocument: 'after' },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  toDto(record: UserRecord): UserDto {
    return {
      id: record._id,
      email: record.email,
      name: record.name,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private toRecord(doc: {
    _id: { toString(): string };
    email: string;
    passwordHash?: string;
    name?: string | null;
    tokenVersion: number;
    createdAt: Date;
    updatedAt: Date;
  }): UserRecord {
    return {
      _id: doc._id.toString(),
      email: doc.email,
      passwordHash: doc.passwordHash ?? '',
      name: doc.name ?? undefined,
      tokenVersion: doc.tokenVersion,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
