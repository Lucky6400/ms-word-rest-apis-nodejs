import pino from 'pino';

function resolveLogLevel(): string {
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  return nodeEnv === 'production' ? 'info' : 'debug';
}

export const logger = pino({
  level: resolveLogLevel(),
  redact: ['req.headers.authorization'],
});
