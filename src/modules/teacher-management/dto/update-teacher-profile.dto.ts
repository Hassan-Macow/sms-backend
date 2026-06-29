import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateTeacherProfileDto {
  @ApiPropertyOptional({ example: 'M.Ed.' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  qualification?: string;

  @ApiPropertyOptional({ example: 'Mathematics' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  specialization?: string;

  @ApiPropertyOptional({
    example: 'Senior mathematics teacher with 10 years of experience.',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  bio?: string;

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
