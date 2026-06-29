import { UserDocument } from '../schemas/user.schema';
import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../../users/enums/user-status.enum';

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

export interface AuthRepositoryPort {
  create(input: CreateUserInput): Promise<UserDocument>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findById(id: string): Promise<UserDocument | null>;
  setRefreshToken(userId: string, refreshTokenHash: string | null): Promise<void>;
  setPasswordResetToken(
    userId: string,
    resetTokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  updateLastLoginAt(userId: string, lastLoginAt: Date): Promise<void>;
}
