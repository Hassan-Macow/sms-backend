import { AcademicYearDocument } from '../schemas/academic-year.schema';
import { GradeDocument } from '../schemas/grade.schema';
import { SectionDocument } from '../schemas/section.schema';
import { SubjectDocument } from '../schemas/subject.schema';
import { AcademicStatus } from '../enums/academic-status.enum';

export interface AcademicResponseShape {
  id: string;
  name: string;
  status: AcademicStatus;
  createdAt: string;
  updatedAt: string;
}

export class EntityResponseFactory {
  static academicYear(entity: AcademicYearDocument): AcademicResponseShape {
    return this.base(entity);
  }

  static grade(entity: GradeDocument): AcademicResponseShape {
    return this.base(entity);
  }

  static section(entity: SectionDocument): AcademicResponseShape {
    return this.base(entity);
  }

  static subject(entity: SubjectDocument): AcademicResponseShape {
    return this.base(entity);
  }

  private static base(entity: {
    id: string;
    name: string;
    status: AcademicStatus;
    createdAt?: Date;
    updatedAt?: Date;
  }): AcademicResponseShape {
    return {
      id: entity.id,
      name: entity.name,
      status: entity.status,
      createdAt: entity.createdAt ? entity.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: entity.updatedAt ? entity.updatedAt.toISOString() : new Date().toISOString(),
    };
  }
}
