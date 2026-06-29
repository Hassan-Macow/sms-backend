import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { TeacherStatus } from '../enums/teacher-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

class CreateTeacherUserDto {
  @ApiProperty({ example: 'Amina' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  firstName!: string;

  @ApiProperty({ example: 'Khan' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  lastName!: string;

  @ApiProperty({ example: 'amina.khan@school.com' })
  @Transform(normalizeEmail)
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiPropertyOptional({ example: '+15551234567' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Matches(/^[+0-9()\-\s]{7,20}$/)
  phone?: string;

  @ApiPropertyOptional({ example: 'https://cdn.school.com/profiles/amina.jpg' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  profilePicture?: string;
}

export class CreateTeacherWithUserDto {
  @ApiProperty({ type: CreateTeacherUserDto })
  @ValidateNested()
  @Type(() => CreateTeacherUserDto)
  user!: CreateTeacherUserDto;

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

export { CreateTeacherUserDto };
