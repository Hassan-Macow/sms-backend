import { StudentGender } from '../enums/student-gender.enum';
import { StudentStatus } from '../enums/student-status.enum';

export interface StudentFilter {
  search?: string;
  status?: StudentStatus;
  gender?: StudentGender;
  gradeId?: string;
  sectionId?: string;
  parentId?: string;
  userIds?: string[];
}
