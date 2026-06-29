import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsOptional, IsString, Max, Min } from 'class-validator';

import { ParentStatus } from '../enums/parent-status.enum';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class ParentQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @Transform(({ value }) => Number.parseInt(String(value ?? '1'), 10))
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @Transform(({ value }) => Number.parseInt(String(value ?? '10'), 10))
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @ApiPropertyOptional({ example: 'hassan' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ParentStatus })
  @IsOptional()
  @IsEnum(ParentStatus)
  status?: ParentStatus;

  @ApiPropertyOptional({ example: '665f4cb32fef0f1df5d2b111' })
  @IsOptional()
  @IsMongoId()
  studentId?: string;
}
