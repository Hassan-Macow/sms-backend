import { AcademicStatus } from '../enums/academic-status.enum';
import { TermDocument } from '../schemas/term.schema';

export interface TermFilter {
  search?: string;
  academicYearId?: string;
  status?: AcademicStatus;
}

export interface TermPagination {
  page: number;
  limit: number;
}

export interface CreateTermInput {
  name: string;
  academicYearId: string;
  termNumber: number;
  startDate: Date;
  endDate: Date;
  status?: AcademicStatus;
}

export interface UpdateTermInput {
  name?: string;
  academicYearId?: string;
  termNumber?: number;
  startDate?: Date;
  endDate?: Date;
  status?: AcademicStatus;
}

export interface TermRepositoryPort {
  create(input: CreateTermInput): Promise<TermDocument>;
  findById(id: string): Promise<TermDocument | null>;
  findMany(filter: TermFilter, pagination: TermPagination): Promise<TermDocument[]>;
  count(filter: TermFilter): Promise<number>;
  updateById(id: string, input: UpdateTermInput): Promise<TermDocument | null>;
  deleteById(id: string): Promise<void>;
}
