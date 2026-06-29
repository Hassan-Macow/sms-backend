import { EnrollmentStatus } from '../enums/enrollment-status.enum';

export interface EnrollmentFilter {
  search?: string;
  status?: EnrollmentStatus;
  studentId?: string;
  academicYearId?: string;
  gradeId?: string;
  sectionId?: string;
  studentIds?: string[];
}
