import { ParentStatus } from '../enums/parent-status.enum';

export interface EmergencyContactInput {
  name: string;
  phone: string;
  email?: string | null;
  relationship: string;
}

export interface ParentFilter {
  search?: string;
  status?: ParentStatus;
  studentId?: string;
  userIds?: string[];
}
