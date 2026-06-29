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

import { ParentStatus } from '../enums/parent-status.enum';
import { EmergencyContactDto } from './emergency-contact.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

class CreateParentUserDto {
  @ApiProperty({ example: 'Sara' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  firstName!: string;

  @ApiProperty({ example: 'Hassan' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  lastName!: string;

  @ApiProperty({ example: 'sara.hassan@email.com' })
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
}

export class CreateParentWithUserDto {
  @ApiProperty({ type: CreateParentUserDto })
  @ValidateNested()
  @Type(() => CreateParentUserDto)
  user!: CreateParentUserDto;

  @ApiPropertyOptional({ example: 'Engineer' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  occupation?: string;

  @ApiPropertyOptional({ example: '123 Main Street, City' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  address?: string;

  @ApiPropertyOptional({ type: [EmergencyContactDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => EmergencyContactDto)
  emergencyContacts?: EmergencyContactDto[];

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b111'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsMongoId({ each: true })
  studentIds?: string[];

  @ApiPropertyOptional({ enum: ParentStatus, example: ParentStatus.ACTIVE })
  @IsOptional()
  @IsEnum(ParentStatus)
  status?: ParentStatus;
}

export class CreateParentDto {
  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  userId!: string;

  @ApiPropertyOptional({ example: 'Engineer' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  occupation?: string;

  @ApiPropertyOptional({ example: '123 Main Street, City' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  address?: string;

  @ApiPropertyOptional({ type: [EmergencyContactDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => EmergencyContactDto)
  emergencyContacts?: EmergencyContactDto[];

  @ApiPropertyOptional({
    type: [String],
    example: ['665f4cb32fef0f1df5d2b111'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsMongoId({ each: true })
  studentIds?: string[];

  @ApiPropertyOptional({ enum: ParentStatus, example: ParentStatus.ACTIVE })
  @IsOptional()
  @IsEnum(ParentStatus)
  status?: ParentStatus;
}

export { CreateParentUserDto };
