import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateEnrollmentDto {
  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  studentId!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b112' })
  @IsMongoId()
  academicYearId!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b113' })
  @IsMongoId()
  gradeId!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b114' })
  @IsMongoId()
  sectionId!: string;

  @ApiProperty({ example: '2026-01-15' })
  @IsDateString()
  enrolledAt!: string;

  @ApiPropertyOptional({
    enum: EnrollmentStatus,
    example: EnrollmentStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({ example: 'Transferred from another school.' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  notes?: string;
}
