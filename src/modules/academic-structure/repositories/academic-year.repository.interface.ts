import { AcademicYearDocument } from '../schemas/academic-year.schema';
import { AcademicStatus } from '../enums/academic-status.enum';

export interface AcademicYearFilter {
  search?: string;
  status?: AcademicStatus;
}

export interface AcademicYearPagination {
  page: number;
  limit: number;
}

export interface CreateAcademicYearInput {
  name: string;
  startYear: number;
  endYear: number;
  status?: AcademicStatus;
  isCurrent?: boolean;
}

export interface UpdateAcademicYearInput {
  name?: string;
  startYear?: number;
  endYear?: number;
  status?: AcademicStatus;
  isCurrent?: boolean;
}

export interface AcademicYearRepositoryPort {
  create(input: CreateAcademicYearInput): Promise<AcademicYearDocument>;
  findById(id: string): Promise<AcademicYearDocument | null>;
  findMany(
    filter: AcademicYearFilter,
    pagination: AcademicYearPagination,
  ): Promise<AcademicYearDocument[]>;
  count(filter: AcademicYearFilter): Promise<number>;
  updateById(id: string, input: UpdateAcademicYearInput): Promise<AcademicYearDocument | null>;
  deleteById(id: string): Promise<void>;
}
