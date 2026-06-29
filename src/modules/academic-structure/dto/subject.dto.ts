import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsMongoId, IsOptional, IsString, ArrayMaxSize } from 'class-validator';

import { SharedAcademicStatusDto } from './shared-academic-status.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateSubjectDto extends SharedAcademicStatusDto {
  @ApiProperty({ example: 'Mathematics' })
  @Transform(trim)
  @IsString()
  name!: string;

  @ApiProperty({ example: 'MATH-101' })
  @Transform(trim)
  @IsString()
  code!: string;

  @ApiProperty({ example: ['665f4cb32fef0f1df5d2b111'], type: [String] })
  @IsArray()
  @ArrayMaxSize(50)
  @IsMongoId({ each: true })
  gradeIds!: string[];

  @ApiProperty({ example: ['665f4cb32fef0f1df5d2b111'], type: [String] })
  @IsArray()
  @ArrayMaxSize(200)
  @IsMongoId({ each: true })
  sectionIds!: string[];

  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  academicYearId!: string;
}

export class UpdateSubjectDto extends SharedAcademicStatusDto {
  @ApiPropertyOptional({ example: 'Mathematics' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'MATH-101' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    example: ['665f4cb32fef0f1df5d2b111'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsMongoId({ each: true })
  gradeIds?: string[];

  @ApiPropertyOptional({
    example: ['665f4cb32fef0f1df5d2b111'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(200)
  @IsMongoId({ each: true })
  sectionIds?: string[];

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  academicYearId?: string;
}
