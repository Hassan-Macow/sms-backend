import { AcademicStatus } from '../enums/academic-status.enum';
import { GradeDocument } from '../schemas/grade.schema';

export interface GradeFilter {
  search?: string;
  academicYearId?: string;
  status?: AcademicStatus;
}

export interface GradePagination {
  page: number;
  limit: number;
}

export interface CreateGradeInput {
  name: string;
  level: number;
  academicYearId: string;
  status?: AcademicStatus;
}

export interface UpdateGradeInput {
  name?: string;
  level?: number;
  academicYearId?: string;
  status?: AcademicStatus;
}

export interface GradeRepositoryPort {
  create(input: CreateGradeInput): Promise<GradeDocument>;
  findById(id: string): Promise<GradeDocument | null>;
  findMany(filter: GradeFilter, pagination: GradePagination): Promise<GradeDocument[]>;
  count(filter: GradeFilter): Promise<number>;
  updateById(id: string, input: UpdateGradeInput): Promise<GradeDocument | null>;
  deleteById(id: string): Promise<void>;
}
