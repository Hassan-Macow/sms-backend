import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UsersAuditMiddleware } from './middleware/users-audit.middleware';
import { USER_REPOSITORY } from './constants/users.constants';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { MongooseUsersRepository } from './repositories/mongoose-users.repository';

@Module({
  imports: [
    InfrastructureAuthModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    JwtAuthGuard,
    RolesGuard,
    UsersAuditMiddleware,
    {
      provide: USER_REPOSITORY,
      useClass: MongooseUsersRepository,
    },
    MongooseUsersRepository,
  ],
  exports: [UsersService],
})
export class UsersModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(UsersAuditMiddleware)
      .forRoutes({ path: 'users/(.*)', method: RequestMethod.ALL });
  }
}
