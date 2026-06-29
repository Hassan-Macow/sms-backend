import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Student, StudentSchema } from '../student-management/schemas/student.schema';
import { UsersModule } from '../users/users.module';
import { PARENT_REPOSITORY } from './constants/parent-management.constants';
import { ParentsAuditMiddleware } from './middleware/parents-audit.middleware';
import { ParentManagementController } from './parent-management.controller';
import { ParentManagementService } from './parent-management.service';
import { MongooseParentRepository } from './repositories/mongoose-parent.repository';
import { Parent, ParentSchema } from './schemas/parent.schema';

@Module({
  imports: [
    InfrastructureAuthModule,
    UsersModule,
    MongooseModule.forFeature([
      { name: Parent.name, schema: ParentSchema },
      { name: User.name, schema: UserSchema },
      { name: Student.name, schema: StudentSchema },
    ]),
  ],
  controllers: [ParentManagementController],
  providers: [
    ParentManagementService,
    JwtAuthGuard,
    RolesGuard,
    ParentsAuditMiddleware,
    {
      provide: PARENT_REPOSITORY,
      useClass: MongooseParentRepository,
    },
    MongooseParentRepository,
  ],
  exports: [ParentManagementService],
})
export class ParentManagementModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(ParentsAuditMiddleware)
      .forRoutes({ path: 'parents/(.*)', method: RequestMethod.ALL });
  }
}
