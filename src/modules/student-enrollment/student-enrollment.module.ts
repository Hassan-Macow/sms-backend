import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import {
  AcademicYear,
  AcademicYearSchema,
} from '../academic-structure/schemas/academic-year.schema';
import { Grade, GradeSchema } from '../academic-structure/schemas/grade.schema';
import { Section, SectionSchema } from '../academic-structure/schemas/section.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Student, StudentSchema } from '../student-management/schemas/student.schema';
import { ENROLLMENT_REPOSITORY } from './constants/student-enrollment.constants';
import { EnrollmentsAuditMiddleware } from './middleware/enrollments-audit.middleware';
import { MongooseEnrollmentRepository } from './repositories/mongoose-enrollment.repository';
import { Enrollment, EnrollmentSchema } from './schemas/enrollment.schema';
import { StudentEnrollmentController } from './student-enrollment.controller';
import { StudentEnrollmentService } from './student-enrollment.service';

@Module({
  imports: [
    InfrastructureAuthModule,
    MongooseModule.forFeature([
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: Student.name, schema: StudentSchema },
      { name: AcademicYear.name, schema: AcademicYearSchema },
      { name: Grade.name, schema: GradeSchema },
      { name: Section.name, schema: SectionSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [StudentEnrollmentController],
  providers: [
    StudentEnrollmentService,
    JwtAuthGuard,
    RolesGuard,
    EnrollmentsAuditMiddleware,
    {
      provide: ENROLLMENT_REPOSITORY,
      useClass: MongooseEnrollmentRepository,
    },
    MongooseEnrollmentRepository,
  ],
  exports: [StudentEnrollmentService],
})
export class StudentEnrollmentModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(EnrollmentsAuditMiddleware)
      .forRoutes({ path: 'enrollments/(.*)', method: RequestMethod.ALL });
  }
}
