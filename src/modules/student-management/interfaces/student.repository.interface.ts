import { StudentGender } from '../enums/student-gender.enum';
import { StudentStatus } from '../enums/student-status.enum';
import { StudentDocument } from '../schemas/student.schema';
import { StudentFilter } from './student-filter.interface';
import { StudentPagination } from './student-pagination.interface';

export interface CreateStudentInput {
  userId: string;
  admissionNumber: string;
  dateOfBirth: Date;
  gender: StudentGender;
  gradeId?: string | null;
  sectionId?: string | null;
  parentIds?: string[];
  enrollmentDate: Date;
  address?: string | null;
  emergencyContact?: string | null;
  status?: StudentStatus;
}

export interface UpdateStudentInput {
  admissionNumber?: string;
  dateOfBirth?: Date;
  gender?: StudentGender;
  gradeId?: string | null;
  sectionId?: string | null;
  parentIds?: string[];
  enrollmentDate?: Date;
  address?: string | null;
  emergencyContact?: string | null;
  status?: StudentStatus;
}

export interface StudentRepositoryPort {
  create(input: CreateStudentInput): Promise<StudentDocument>;
  findById(id: string): Promise<StudentDocument | null>;
  findByUserId(userId: string): Promise<StudentDocument | null>;
  findByAdmissionNumber(admissionNumber: string): Promise<StudentDocument | null>;
  findMany(filter: StudentFilter, pagination: StudentPagination): Promise<StudentDocument[]>;
  count(filter: StudentFilter): Promise<number>;
  updateById(id: string, input: UpdateStudentInput): Promise<StudentDocument | null>;
  deleteById(id: string): Promise<void>;
}
