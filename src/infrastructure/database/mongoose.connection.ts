import mongoose from 'mongoose';
import { getEnv } from '@/config/env.js';
import { logger } from '@/infrastructure/logger/logger.js';

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return;
  }
  const { MONGODB_URI } = getEnv();
  await mongoose.connect(MONGODB_URI);
  logger.info('Connected to MongoDB');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info('Disconnected from MongoDB');
}

export async function clearDatabase(): Promise<void> {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key]?.deleteMany({});
  }
}
