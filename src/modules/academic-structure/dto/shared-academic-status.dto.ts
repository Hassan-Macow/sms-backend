import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

import { AcademicStatus } from '../enums/academic-status.enum';

export class SharedAcademicStatusDto {
  @ApiProperty({ enum: AcademicStatus, required: false })
  @IsOptional()
  @IsEnum(AcademicStatus)
  status?: AcademicStatus;
}
