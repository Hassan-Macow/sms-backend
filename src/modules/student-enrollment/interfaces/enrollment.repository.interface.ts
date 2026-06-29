import { EnrollmentStatus } from '../enums/enrollment-status.enum';
import { EnrollmentDocument } from '../schemas/enrollment.schema';
import { EnrollmentFilter } from './enrollment-filter.interface';
import { EnrollmentPagination } from './enrollment-pagination.interface';

export interface CreateEnrollmentInput {
  studentId: string;
  academicYearId: string;
  gradeId: string;
  sectionId: string;
  enrolledAt: Date;
  status?: EnrollmentStatus;
  notes?: string | null;
}

export interface UpdateEnrollmentInput {
  gradeId?: string;
  sectionId?: string;
  enrolledAt?: Date;
  status?: EnrollmentStatus;
  notes?: string | null;
}

export interface EnrollmentRepositoryPort {
  create(input: CreateEnrollmentInput): Promise<EnrollmentDocument>;
  findById(id: string): Promise<EnrollmentDocument | null>;
  findByStudentAndAcademicYear(
    studentId: string,
    academicYearId: string,
  ): Promise<EnrollmentDocument | null>;
  findMany(
    filter: EnrollmentFilter,
    pagination: EnrollmentPagination,
  ): Promise<EnrollmentDocument[]>;
  count(filter: EnrollmentFilter): Promise<number>;
  updateById(id: string, input: UpdateEnrollmentInput): Promise<EnrollmentDocument | null>;
  deleteById(id: string): Promise<void>;
}
