import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

import { TeacherStatus } from '../enums/teacher-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateTeacherDto {
  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  userId!: string;

  @ApiProperty({ example: 'TCH-1001' })
  @Transform(trim)
  @IsString()
  @MinLength(3)
  employeeId!: string;

  @ApiProperty({ example: 'M.Ed.' })
  @Transform(trim)
  @IsString()
  qualification!: string;

  @ApiProperty({ example: 'Mathematics' })
  @Transform(trim)
  @IsString()
  specialization!: string;

  @ApiPropertyOptional({
    example: 'Senior mathematics teacher with 10 years of experience.',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  bio?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b111'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsMongoId({ each: true })
  subjectIds?: string[];

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b111'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsMongoId({ each: true })
  sectionIds?: string[];

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b111'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsMongoId({ each: true })
  classIds?: string[];

  @ApiPropertyOptional({ enum: TeacherStatus, example: TeacherStatus.ACTIVE })
  @IsOptional()
  @IsEnum(TeacherStatus)
  status?: TeacherStatus;
}
