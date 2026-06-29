import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';

class EnrollmentStudentSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  admissionNumber!: string;

  @ApiProperty()
  firstName!: string;

  @ApiProperty()
  lastName!: string;
}

class EnrollmentAcademicYearSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  startYear!: number;

  @ApiProperty()
  endYear!: number;

  @ApiProperty()
  isCurrent!: boolean;
}

class EnrollmentGradeSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  level!: number;
}

class EnrollmentSectionSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  capacity!: number;
}

export class EnrollmentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  studentId!: string;

  @ApiProperty()
  academicYearId!: string;

  @ApiProperty()
  gradeId!: string;

  @ApiProperty()
  sectionId!: string;

  @ApiProperty({ type: EnrollmentStudentSummaryDto })
  student!: EnrollmentStudentSummaryDto;

  @ApiProperty({ type: EnrollmentAcademicYearSummaryDto })
  academicYear!: EnrollmentAcademicYearSummaryDto;

  @ApiProperty({ type: EnrollmentGradeSummaryDto })
  grade!: EnrollmentGradeSummaryDto;

  @ApiProperty({ type: EnrollmentSectionSummaryDto })
  section!: EnrollmentSectionSummaryDto;

  @ApiProperty()
  enrolledAt!: string;

  @ApiProperty({ enum: EnrollmentStatus })
  status!: EnrollmentStatus;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}
