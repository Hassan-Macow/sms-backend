import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsMongoId, IsOptional, IsString, Max, Min } from 'class-validator';

import { SharedAcademicStatusDto } from './shared-academic-status.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateSectionDto extends SharedAcademicStatusDto {
  @ApiProperty({ example: 'A' })
  @Transform(trim)
  @IsString()
  name!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  gradeId!: string;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  academicYearId!: string;

  @ApiProperty({ example: 40 })
  @IsInt()
  @Min(1)
  @Max(500)
  capacity!: number;
}

export class UpdateSectionDto extends SharedAcademicStatusDto {
  @ApiPropertyOptional({ example: 'A' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  gradeId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  academicYearId?: string;

  @ApiPropertyOptional({ example: 40 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  capacity?: number;
}
