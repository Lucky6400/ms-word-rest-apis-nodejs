import { getEnv } from '@/config/env.js';
import { createApp } from '@/app.js';
import { connectDatabase } from '@/infrastructure/database/mongoose.connection.js';
import { logger } from '@/infrastructure/logger/logger.js';

async function main(): Promise<void> {
  const { PORT } = getEnv();
  await connectDatabase();

  const app = createApp();
  app.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT}`);
  });
}

main().catch((error) => {
  logger.error({ error }, 'Failed to start server');
  process.exit(1);
});
