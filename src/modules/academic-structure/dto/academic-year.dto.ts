import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

import { SharedAcademicStatusDto } from './shared-academic-status.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateAcademicYearDto extends SharedAcademicStatusDto {
  @ApiProperty({ example: '2025-2026' })
  @Transform(trim)
  @IsString()
  name!: string;

  @ApiProperty({ example: 2025 })
  @IsInt()
  @Min(1900)
  @Max(3000)
  startYear!: number;

  @ApiProperty({ example: 2026 })
  @IsInt()
  @Min(1900)
  @Max(3000)
  endYear!: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;
}

export class UpdateAcademicYearDto extends SharedAcademicStatusDto {
  @ApiPropertyOptional({ example: '2025-2026' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 2025 })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(3000)
  startYear?: number;

  @ApiPropertyOptional({ example: 2026 })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(3000)
  endYear?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;
}
