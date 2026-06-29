import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { join } from 'path';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AppConfiguration } from './config/app.config';
import { UploadConfiguration } from './config/upload.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const appConfig = configService.get<AppConfiguration>('app');
  const uploadConfig = configService.get<UploadConfiguration>('upload');

  if (uploadConfig) {
    app.useStaticAssets(join(process.cwd(), uploadConfig.directory), {
      prefix: uploadConfig.publicBasePath,
    });
  }

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.use(helmet());
  app.use(compression());
  app.use(
    rateLimit({
      windowMs: appConfig?.rateLimit.windowMs ?? 60_000,
      limit: appConfig?.rateLimit.limit ?? 100,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
    }),
  );
  app.enableCors({
    origin: appConfig?.corsOrigins.length ? appConfig.corsOrigins : true,
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const httpAdapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapterHost));

  const swaggerConfig = new DocumentBuilder()
    .setTitle(appConfig?.name ?? 'School Management System API')
    .setDescription('School Management System REST API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(appConfig?.swaggerPath ?? 'docs', app, swaggerDocument);

  await app.listen(appConfig?.port ?? 3000);
}

void bootstrap();
