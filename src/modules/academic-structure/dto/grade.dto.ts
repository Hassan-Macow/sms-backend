import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsMongoId, IsOptional, IsString, Max, Min } from 'class-validator';

import { SharedAcademicStatusDto } from './shared-academic-status.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateGradeDto extends SharedAcademicStatusDto {
  @ApiProperty({ example: 'Grade 1' })
  @Transform(trim)
  @IsString()
  name!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  @Max(20)
  level!: number;

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  academicYearId!: string;
}

export class UpdateGradeDto extends SharedAcademicStatusDto {
  @ApiPropertyOptional({ example: 'Grade 1' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  level?: number;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  academicYearId?: string;
}
