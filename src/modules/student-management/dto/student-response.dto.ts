import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { StudentGender } from '../enums/student-gender.enum';
import { StudentStatus } from '../enums/student-status.enum';
import { ParentResponseDto } from '../../parent-management/dto/parent-response.dto';

class StudentUserProfileDto {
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

class StudentGradeSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  level!: number;

  @ApiProperty()
  status!: string;
}

class StudentSectionSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  gradeId!: string;

  @ApiProperty()
  status!: string;
}

export class StudentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty()
  admissionNumber!: string;

  @ApiProperty()
  dateOfBirth!: string;

  @ApiProperty({ enum: StudentGender })
  gender!: StudentGender;

  @ApiPropertyOptional({ nullable: true })
  gradeId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sectionId!: string | null;

  @ApiProperty({ type: [String] })
  parentIds!: string[];

  @ApiProperty({ type: [ParentResponseDto] })
  parents!: ParentResponseDto[];

  @ApiPropertyOptional({ type: StudentGradeSummaryDto, nullable: true })
  grade!: StudentGradeSummaryDto | null;

  @ApiPropertyOptional({ type: StudentSectionSummaryDto, nullable: true })
  section!: StudentSectionSummaryDto | null;

  @ApiProperty()
  enrollmentDate!: string;

  @ApiPropertyOptional({ nullable: true })
  address!: string | null;

  @ApiPropertyOptional({ nullable: true })
  emergencyContact!: string | null;

  @ApiProperty({ enum: StudentStatus })
  status!: StudentStatus;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty({ type: StudentUserProfileDto })
  profile!: StudentUserProfileDto;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}
