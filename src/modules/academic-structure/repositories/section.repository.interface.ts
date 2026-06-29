import { AcademicStatus } from '../enums/academic-status.enum';
import { SectionDocument } from '../schemas/section.schema';

export interface SectionFilter {
  search?: string;
  academicYearId?: string;
  gradeId?: string;
  status?: AcademicStatus;
}

export interface SectionPagination {
  page: number;
  limit: number;
}

export interface CreateSectionInput {
  name: string;
  gradeId: string;
  academicYearId: string;
  capacity: number;
  status?: AcademicStatus;
}

export interface UpdateSectionInput {
  name?: string;
  gradeId?: string;
  academicYearId?: string;
  capacity?: number;
  status?: AcademicStatus;
}

export interface SectionRepositoryPort {
  create(input: CreateSectionInput): Promise<SectionDocument>;
  findById(id: string): Promise<SectionDocument | null>;
  findMany(filter: SectionFilter, pagination: SectionPagination): Promise<SectionDocument[]>;
  count(filter: SectionFilter): Promise<number>;
  updateById(id: string, input: UpdateSectionInput): Promise<SectionDocument | null>;
  deleteById(id: string): Promise<void>;
}
