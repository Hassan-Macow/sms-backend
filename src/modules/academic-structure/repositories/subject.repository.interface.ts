import { AcademicStatus } from '../enums/academic-status.enum';
import { SubjectDocument } from '../schemas/subject.schema';

export interface SubjectFilter {
  search?: string;
  academicYearId?: string;
  gradeId?: string;
  sectionId?: string;
  status?: AcademicStatus;
}

export interface SubjectPagination {
  page: number;
  limit: number;
}

export interface CreateSubjectInput {
  name: string;
  code: string;
  gradeIds: string[];
  sectionIds: string[];
  academicYearId: string;
  status?: AcademicStatus;
}

export interface UpdateSubjectInput {
  name?: string;
  code?: string;
  gradeIds?: string[];
  sectionIds?: string[];
  academicYearId?: string;
  status?: AcademicStatus;
}

export interface SubjectRepositoryPort {
  create(input: CreateSubjectInput): Promise<SubjectDocument>;
  findById(id: string): Promise<SubjectDocument | null>;
  findMany(filter: SubjectFilter, pagination: SubjectPagination): Promise<SubjectDocument[]>;
  count(filter: SubjectFilter): Promise<number>;
  updateById(id: string, input: UpdateSubjectInput): Promise<SubjectDocument | null>;
  deleteById(id: string): Promise<void>;
}
