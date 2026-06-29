import { registerAs } from '@nestjs/config';

export interface JwtConfiguration {
  secret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

export default registerAs('jwt', (): JwtConfiguration => ({
  secret: process.env.JWT_SECRET ?? '',
  accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
}));
