import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { UserRole } from '../../auth/enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'Amina' })
  firstName!: string;

  @ApiProperty({ example: 'Khan' })
  lastName!: string;

  @ApiProperty({ example: 'amina.khan@school.com' })
  email!: string;

  @ApiPropertyOptional({ nullable: true, example: '+15551234567' })
  phone!: string | null;

  @ApiProperty({ enum: UserRole })
  role!: UserRole;

  @ApiProperty({ enum: UserStatus })
  status!: UserStatus;

  @ApiPropertyOptional({
    nullable: true,
    example: 'https://cdn.school.com/profiles/amina.jpg',
  })
  profilePicture!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '2026-06-28T10:00:00.000Z' })
  lastLoginAt!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-06-28T09:59:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-06-28T10:00:00.000Z' })
  updatedAt!: string;
}
