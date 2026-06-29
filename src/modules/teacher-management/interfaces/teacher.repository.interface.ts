import { TeacherStatus } from '../enums/teacher-status.enum';
import { TeacherDocument } from '../schemas/teacher.schema';
import { TeacherFilter } from './teacher-filter.interface';
import { TeacherPagination } from './teacher-pagination.interface';

export interface CreateTeacherInput {
  userId: string;
  employeeId: string;
  qualification: string;
  specialization: string;
  bio?: string | null;
  subjectIds?: string[];
  sectionIds?: string[];
  classIds?: string[];
  status?: TeacherStatus;
}

export interface UpdateTeacherInput {
  employeeId?: string;
  qualification?: string;
  specialization?: string;
  bio?: string | null;
  subjectIds?: string[];
  sectionIds?: string[];
  classIds?: string[];
  status?: TeacherStatus;
}

export interface TeacherRepositoryPort {
  create(input: CreateTeacherInput): Promise<TeacherDocument>;
  findById(id: string): Promise<TeacherDocument | null>;
  findByUserId(userId: string): Promise<TeacherDocument | null>;
  findByEmployeeId(employeeId: string): Promise<TeacherDocument | null>;
  findMany(filter: TeacherFilter, pagination: TeacherPagination): Promise<TeacherDocument[]>;
  count(filter: TeacherFilter): Promise<number>;
  updateById(id: string, input: UpdateTeacherInput): Promise<TeacherDocument | null>;
  deleteById(id: string): Promise<void>;
}
