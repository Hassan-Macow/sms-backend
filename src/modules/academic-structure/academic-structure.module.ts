import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule as InfrastructureAuthModule } from '../../infrastructure/auth/auth.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AcademicStructureController } from './academic-structure.controller';
import { AcademicStructureService } from './academic-structure.service';
import {
  ACADEMIC_YEAR_REPOSITORY,
  TERM_REPOSITORY,
  GRADE_REPOSITORY,
  SECTION_REPOSITORY,
  SUBJECT_REPOSITORY,
} from './academic-structure.tokens';
import { AcademicYear, AcademicYearSchema } from './schemas/academic-year.schema';
import { Term, TermSchema } from './schemas/term.schema';
import { Grade, GradeSchema } from './schemas/grade.schema';
import { Section, SectionSchema } from './schemas/section.schema';
import { Subject, SubjectSchema } from './schemas/subject.schema';
import { MongooseAcademicYearRepository } from './repositories/mongoose-academic-year.repository';
import { MongooseTermRepository } from './repositories/mongoose-term.repository';
import { MongooseGradeRepository } from './repositories/mongoose-grade.repository';
import { MongooseSectionRepository } from './repositories/mongoose-section.repository';
import { MongooseSubjectRepository } from './repositories/mongoose-subject.repository';

@Module({
  imports: [
    InfrastructureAuthModule,
    MongooseModule.forFeature([
      { name: AcademicYear.name, schema: AcademicYearSchema },
      { name: Term.name, schema: TermSchema },
      { name: Grade.name, schema: GradeSchema },
      { name: Section.name, schema: SectionSchema },
      { name: Subject.name, schema: SubjectSchema },
    ]),
  ],
  controllers: [AcademicStructureController],
  providers: [
    AcademicStructureService,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: ACADEMIC_YEAR_REPOSITORY,
      useClass: MongooseAcademicYearRepository,
    },
    {
      provide: TERM_REPOSITORY,
      useClass: MongooseTermRepository,
    },
    {
      provide: GRADE_REPOSITORY,
      useClass: MongooseGradeRepository,
    },
    {
      provide: SECTION_REPOSITORY,
      useClass: MongooseSectionRepository,
    },
    {
      provide: SUBJECT_REPOSITORY,
      useClass: MongooseSubjectRepository,
    },
    MongooseAcademicYearRepository,
    MongooseTermRepository,
    MongooseGradeRepository,
    MongooseSectionRepository,
    MongooseSubjectRepository,
  ],
  exports: [AcademicStructureService],
})
export class AcademicStructureModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply().forRoutes({
      path: 'academic-structure/(.*)',
      method: RequestMethod.ALL,
    });
  }
}
