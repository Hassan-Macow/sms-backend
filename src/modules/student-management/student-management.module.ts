import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { Grade, GradeSchema } from '../academic-structure/schemas/grade.schema';
import { Section, SectionSchema } from '../academic-structure/schemas/section.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ParentManagementModule } from '../parent-management/parent-management.module';
import { UsersModule } from '../users/users.module';
import { STUDENT_REPOSITORY } from './constants/student-management.constants';
import { StudentsAuditMiddleware } from './middleware/students-audit.middleware';
import { MongooseStudentRepository } from './repositories/mongoose-student.repository';
import { Student, StudentSchema } from './schemas/student.schema';
import { ProfilePhotoUploadService } from './services/profile-photo-upload.service';
import { StudentManagementController } from './student-management.controller';
import { StudentManagementService } from './student-management.service';

@Module({
  imports: [
    InfrastructureAuthModule,
    UsersModule,
    ParentManagementModule,
    MongooseModule.forFeature([
      { name: Student.name, schema: StudentSchema },
      { name: User.name, schema: UserSchema },
      { name: Grade.name, schema: GradeSchema },
      { name: Section.name, schema: SectionSchema },
    ]),
  ],
  controllers: [StudentManagementController],
  providers: [
    StudentManagementService,
    ProfilePhotoUploadService,
    JwtAuthGuard,
    RolesGuard,
    StudentsAuditMiddleware,
    {
      provide: STUDENT_REPOSITORY,
      useClass: MongooseStudentRepository,
    },
    MongooseStudentRepository,
  ],
  exports: [StudentManagementService],
})
export class StudentManagementModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(StudentsAuditMiddleware)
      .forRoutes({ path: 'students/(.*)', method: RequestMethod.ALL });
  }
}
