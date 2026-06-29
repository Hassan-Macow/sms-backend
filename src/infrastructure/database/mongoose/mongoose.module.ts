import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('database.uri'),
        dbName: configService.get<string>('database.name') || undefined,
        autoIndex: configService.get<string>('app.environment') !== 'production',
      }),
    }),
  ],
  exports: [MongooseModule],
})
export class MongooseDatabaseModule {}
