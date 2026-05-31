import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach } from 'vitest';
import { resetEnvCache } from '@/config/env.js';
import { clearDatabase, connectDatabase } from '@/infrastructure/database/mongoose.connection.js';

const configPath = join(tmpdir(), 'ms-word-test-mongo-uri.txt');

process.env.NODE_ENV = 'test';
process.env.PORT = '0';
process.env.MONGODB_URI =
  process.env.MONGODB_URI ?? readFileSync(configPath, 'utf8').trim();
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.JWT_SECRET = 'test-jwt-secret-minimum-32-characters-long';
process.env.JWT_ACCESS_EXPIRES_IN = '1h';
process.env.BCRYPT_ROUNDS = '4';
process.env.MAX_DOCUMENT_BYTES = '1024';
process.env.MAX_REQUEST_BODY = '2048';
process.env.RATE_LIMIT_WINDOW_MS = '60000';
process.env.RATE_LIMIT_MAX = '1000';

resetEnvCache();

await connectDatabase();

beforeEach(async () => {
  await clearDatabase();
});
