import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ParentStatus } from '../enums/parent-status.enum';
import { EmergencyContactDto } from './emergency-contact.dto';

class ParentUserProfileDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  firstName!: string;

  @ApiProperty()
  lastName!: string;

  @ApiProperty()
  email!: string;

  @ApiPropertyOptional({ nullable: true })
  phone!: string | null;

  @ApiPropertyOptional({ nullable: true })
  profilePicture!: string | null;

  @ApiProperty()
  status!: string;
}

class LinkedStudentSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  admissionNumber!: string;

  @ApiProperty()
  firstName!: string;

  @ApiProperty()
  lastName!: string;

  @ApiPropertyOptional({ nullable: true })
  gradeId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sectionId!: string | null;

  @ApiProperty()
  status!: string;
}

export class ParentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiPropertyOptional({ nullable: true })
  occupation!: string | null;

  @ApiPropertyOptional({ nullable: true })
  address!: string | null;

  @ApiProperty({ type: [EmergencyContactDto] })
  emergencyContacts!: EmergencyContactDto[];

  @ApiProperty({ type: [String] })
  studentIds!: string[];

  @ApiProperty({ type: [LinkedStudentSummaryDto] })
  students!: LinkedStudentSummaryDto[];

  @ApiProperty({ enum: ParentStatus })
  status!: ParentStatus;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty({ type: ParentUserProfileDto })
  profile!: ParentUserProfileDto;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}
