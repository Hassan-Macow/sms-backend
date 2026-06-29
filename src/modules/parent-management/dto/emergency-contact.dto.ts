import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class EmergencyContactDto {
  @ApiProperty({ example: 'John Hassan' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '+15559876543' })
  @Transform(trim)
  @IsString()
  @Matches(/^[+0-9()\-\s]{7,20}$/)
  phone!: string;

  @ApiPropertyOptional({ example: 'john.hassan@email.com' })
  @IsOptional()
  @Transform(normalizeEmail)
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'Uncle' })
  @Transform(trim)
  @IsString()
  @MinLength(2)
  relationship!: string;
}
