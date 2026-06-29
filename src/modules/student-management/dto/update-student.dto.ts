import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

import { StudentGender } from '../enums/student-gender.enum';
import { StudentStatus } from '../enums/student-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateStudentDto {
  @ApiPropertyOptional({ example: 'ADM-2026-0001' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Matches(/^[A-Z0-9-]{4,30}$/, {
    message:
      'admissionNumber must be 4-30 characters using uppercase letters, numbers, and hyphens',
  })
  admissionNumber?: string;

  @ApiPropertyOptional({ example: '2012-05-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: StudentGender })
  @IsOptional()
  @IsEnum(StudentGender)
  gender?: StudentGender;

  @ApiPropertyOptional({ example: '2026-01-10' })
  @IsOptional()
  @IsDateString()
  enrollmentDate?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  gradeId?: string;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b112' })
  @IsOptional()
  @IsMongoId()
  sectionId?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b113'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsMongoId({ each: true })
  parentIds?: string[];

  @ApiPropertyOptional({ example: '123 Main Street, City' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '+15559876543' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Matches(/^[+0-9()\-\s]{7,20}$/)
  emergencyContact?: string;

  @ApiPropertyOptional({ enum: StudentStatus })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;
}
