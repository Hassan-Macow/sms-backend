import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateEnrollmentDto {
  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b113' })
  @IsOptional()
  @IsMongoId()
  gradeId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b114' })
  @IsOptional()
  @IsMongoId()
  sectionId?: string;

  @ApiPropertyOptional({ example: '2026-01-15' })
  @IsOptional()
  @IsDateString()
  enrolledAt?: string;

  @ApiPropertyOptional({ enum: EnrollmentStatus })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({ example: 'Promoted to next section.' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  notes?: string;
}
