import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsOptional, IsString, Max, Min } from 'class-validator';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class EnrollmentQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @Transform(({ value }) => Number.parseInt(String(value ?? '1'), 10))
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @Transform(({ value }) => Number.parseInt(String(value ?? '10'), 10))
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @ApiPropertyOptional({ example: 'ADM-2026' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: EnrollmentStatus })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  studentId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b112' })
  @IsOptional()
  @IsMongoId()
  academicYearId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b113' })
  @IsOptional()
  @IsMongoId()
  gradeId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b114' })
  @IsOptional()
  @IsMongoId()
  sectionId?: string;
}
