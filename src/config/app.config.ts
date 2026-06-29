import { registerAs } from '@nestjs/config';

export interface AppConfiguration {
  name: string;
  port: number;
  environment: string;
  swaggerPath: string;
  corsOrigins: string[];
  rateLimit: {
    windowMs: number;
    limit: number;
  };
  logLevel: string;
}

export default registerAs('app', (): AppConfiguration => ({
  name: process.env.APP_NAME ?? 'School Management System API',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  environment: process.env.NODE_ENV ?? 'development',
  swaggerPath: process.env.SWAGGER_PATH ?? 'docs',
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  rateLimit: {
    windowMs: Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10),
    limit: Number.parseInt(process.env.RATE_LIMIT_LIMIT ?? '100', 10),
  },
  logLevel: process.env.LOG_LEVEL ?? 'info',
}));
