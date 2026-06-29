import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { TeacherStatus } from '../enums/teacher-status.enum';
import {
  TeacherClassSummaryDto,
  TeacherSectionSummaryDto,
  TeacherSubjectSummaryDto,
} from './teacher-relation-summary.dto';

class TeacherUserProfileDto {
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

export class TeacherResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty()
  employeeId!: string;

  @ApiProperty()
  qualification!: string;

  @ApiProperty()
  specialization!: string;

  @ApiPropertyOptional({ nullable: true })
  bio!: string | null;

  @ApiProperty({ type: [String] })
  subjectIds!: string[];

  @ApiProperty({ type: [String] })
  sectionIds!: string[];

  @ApiProperty({ type: [String] })
  classIds!: string[];

  @ApiProperty({ type: [TeacherSubjectSummaryDto] })
  subjects!: TeacherSubjectSummaryDto[];

  @ApiProperty({ type: [TeacherSectionSummaryDto] })
  sections!: TeacherSectionSummaryDto[];

  @ApiProperty({ type: [TeacherClassSummaryDto] })
  classes!: TeacherClassSummaryDto[];

  @ApiProperty({ enum: TeacherStatus })
  status!: TeacherStatus;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty({ type: TeacherUserProfileDto })
  profile!: TeacherUserProfileDto;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}
