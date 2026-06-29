import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';

import { createWinstonLoggerOptions } from './winston.logger';

@Module({
  imports: [
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => createWinstonLoggerOptions(configService),
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
