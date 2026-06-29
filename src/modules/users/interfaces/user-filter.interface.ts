import { UserRole } from '../../auth/enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';

export interface UserFilter {
  search?: string;
  role?: UserRole;
  status?: UserStatus;
}
