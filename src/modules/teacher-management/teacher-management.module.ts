import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { Grade, GradeSchema } from '../academic-structure/schemas/grade.schema';
import { Section, SectionSchema } from '../academic-structure/schemas/section.schema';
import { Subject, SubjectSchema } from '../academic-structure/schemas/subject.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UsersModule } from '../users/users.module';
import { TEACHER_REPOSITORY } from './constants/teacher-management.constants';
import { TeachersAuditMiddleware } from './middleware/teachers-audit.middleware';
import { MongooseTeacherRepository } from './repositories/mongoose-teacher.repository';
import { Teacher, TeacherSchema } from './schemas/teacher.schema';
import { TeacherManagementController } from './teacher-management.controller';
import { TeacherManagementService } from './teacher-management.service';

@Module({
  imports: [
    InfrastructureAuthModule,
    UsersModule,
    MongooseModule.forFeature([
      { name: Teacher.name, schema: TeacherSchema },
      { name: User.name, schema: UserSchema },
      { name: Subject.name, schema: SubjectSchema },
      { name: Section.name, schema: SectionSchema },
      { name: Grade.name, schema: GradeSchema },
    ]),
  ],
  controllers: [TeacherManagementController],
  providers: [
    TeacherManagementService,
    JwtAuthGuard,
    RolesGuard,
    TeachersAuditMiddleware,
    {
      provide: TEACHER_REPOSITORY,
      useClass: MongooseTeacherRepository,
    },
    MongooseTeacherRepository,
  ],
  exports: [TeacherManagementService],
})
export class TeacherManagementModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(TeachersAuditMiddleware)
      .forRoutes({ path: 'teachers/(.*)', method: RequestMethod.ALL });
  }
}
