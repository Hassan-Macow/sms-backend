import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsMongoId, IsOptional, IsString, Max, Min } from 'class-validator';

import { SharedAcademicStatusDto } from './shared-academic-status.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateTermDto extends SharedAcademicStatusDto {
  @ApiProperty({ example: 'First Term' })
  @Transform(trim)
  @IsString()
  name!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  academicYearId!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  @Max(4)
  termNumber!: number;

  @ApiProperty({ example: '2025-09-01' })
  @IsDateString()
  startDate!: string;

  @ApiProperty({ example: '2025-12-15' })
  @IsDateString()
  endDate!: string;
}

export class UpdateTermDto extends SharedAcademicStatusDto {
  @ApiPropertyOptional({ example: 'First Term' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  academicYearId?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4)
  termNumber?: number;

  @ApiPropertyOptional({ example: '2025-09-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-12-15' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
