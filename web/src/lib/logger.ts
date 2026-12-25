import pino from 'pino';

// One JSON object per log line. The correlation id is added by child loggers (see forRequest).
export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'crs-web' },
  redact: ['password', '*.password', 'accessToken', '*.accessToken', 'headers.authorization', 'headers.cookie'],
});

export const forRequest = (correlationId: string | null | undefined) =>
  logger.child({ correlationId: correlationId || 'none' });
