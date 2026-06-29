import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import uploadConfig from './config/upload.config';
import { validateEnvironment } from './config/env.validation';
import { MongooseDatabaseModule } from './infrastructure/database/mongoose/mongoose.module';
import { LoggerModule } from './infrastructure/logging/logger.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AcademicStructureModule } from './modules/academic-structure/academic-structure.module';
import { TeacherManagementModule } from './modules/teacher-management/teacher-management.module';
import { ParentManagementModule } from './modules/parent-management/parent-management.module';
import { StudentManagementModule } from './modules/student-management/student-management.module';
import { StudentEnrollmentModule } from './modules/student-enrollment/student-enrollment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env.local', '.env'],
      load: [appConfig, databaseConfig, jwtConfig, uploadConfig],
      validate: validateEnvironment,
    }),
    LoggerModule,
    MongooseDatabaseModule,
    AuthModule,
    UsersModule,
    AcademicStructureModule,
    TeacherManagementModule,
    ParentManagementModule,
    StudentManagementModule,
    StudentEnrollmentModule,
  ],
})
export class AppModule {}
