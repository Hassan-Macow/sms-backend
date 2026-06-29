import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Reflector } from '@nestjs/core';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { AuthAuditMiddleware } from './middleware/auth-audit.middleware';
import { AUTH_REPOSITORY } from './constants/auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { MongooseAuthRepository } from './repositories/auth.repository';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    InfrastructureAuthModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    ConfigModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    Reflector,
    JwtAuthGuard,
    RolesGuard,
    AuthAuditMiddleware,
    {
      provide: AUTH_REPOSITORY,
      useClass: MongooseAuthRepository,
    },
    MongooseAuthRepository,
  ],
  exports: [AuthService],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuthAuditMiddleware).forRoutes(AuthController);
  }
}
