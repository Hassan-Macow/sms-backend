import { TeacherStatus } from '../enums/teacher-status.enum';

export interface TeacherFilter {
  search?: string;
  status?: TeacherStatus;
  subjectId?: string;
  sectionId?: string;
  classId?: string;
  userIds?: string[];
}
