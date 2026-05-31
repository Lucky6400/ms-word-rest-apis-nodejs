import cors from 'cors';
import express, { type Application } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { getEnv } from '@/config/env.js';
import { createContainer } from '@/bootstrap/container.js';
import { errorHandler } from '@/shared/middleware/error-handler.middleware.js';
import { logger } from '@/infrastructure/logger/logger.js';

export function createApp(): Application {
  const env = getEnv();
  const app = express();
  const container = createContainer();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: false,
    }),
  );
  app.use(
    pinoHttp({
      logger,
      autoLogging: env.NODE_ENV !== 'test',
    }),
  );
  app.use(express.json({ limit: env.MAX_REQUEST_BODY }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
  });

  app.use('/api/v1/auth', container.authRoutes);
  app.use('/api/v1/documents', container.documentRoutes);

  app.use(errorHandler);

  return app;
}
