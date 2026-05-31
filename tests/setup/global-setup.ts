import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer | undefined;

export async function setup(): Promise<void> {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  const configPath = join(tmpdir(), 'ms-word-test-mongo-uri.txt');
  writeFileSync(configPath, uri, 'utf8');
  process.env.MONGODB_URI = uri;
}

export async function teardown(): Promise<void> {
  await mongod?.stop();
}
