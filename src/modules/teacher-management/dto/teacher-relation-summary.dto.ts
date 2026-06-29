import { ApiProperty } from '@nestjs/swagger';

export class TeacherSubjectSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  code!: string;

  @ApiProperty()
  status!: string;
}

export class TeacherSectionSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  gradeId!: string;

  @ApiProperty()
  status!: string;
}

export class TeacherClassSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  level!: number;

  @ApiProperty()
  status!: string;
}
