import { ConfigService } from '@nestjs/config';
import { WinstonModuleOptions } from 'nest-winston';
import { format, transports } from 'winston';

export function createWinstonLoggerOptions(configService: ConfigService): WinstonModuleOptions {
  const appName = configService.get<string>('app.name') ?? 'School Management System API';
  const logLevel = configService.get<string>('app.logLevel') ?? 'info';

  return {
    level: logLevel,
    transports: [
      new transports.Console({
        format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
      }),
    ],
    defaultMeta: {
      service: appName,
    },
    exitOnError: false,
  };
}
