import { registerAs } from '@nestjs/config';

export interface DatabaseConfiguration {
  uri: string;
  name?: string;
}

export default registerAs('database', (): DatabaseConfiguration => ({
  uri: process.env.MONGODB_URI ?? '',
  name: process.env.MONGODB_DB_NAME?.trim() || undefined,
}));
