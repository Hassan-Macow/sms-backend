import { UserRole } from '../../auth/enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';
import { UserDocument } from '../schemas/user.schema';
import { UserFilter } from './user-filter.interface';
import { UserPagination } from './user-pagination.interface';

export interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone?: string | null;
  role: UserRole;
  status?: UserStatus;
  profilePicture?: string | null;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  passwordHash?: string;
  phone?: string | null;
  role?: UserRole;
  status?: UserStatus;
  profilePicture?: string | null;
}

export interface UsersRepositoryPort {
  create(input: CreateUserInput): Promise<UserDocument>;
  findById(id: string): Promise<UserDocument | null>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findMany(filter: UserFilter, pagination: UserPagination): Promise<UserDocument[]>;
  count(filter: UserFilter): Promise<number>;
  updateById(id: string, input: UpdateUserInput): Promise<UserDocument | null>;
  deleteById(id: string): Promise<void>;
}
