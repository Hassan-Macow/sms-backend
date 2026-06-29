import { ApiProperty } from '@nestjs/swagger';

import { AcademicStatus } from '../enums/academic-status.enum';

export class AcademicEntityResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: '2025-2026' })
  name!: string;

  @ApiProperty({ example: 'ACTIVE', enum: AcademicStatus })
  status!: AcademicStatus;

  @ApiProperty({ example: '2026-06-28T09:59:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-06-28T10:00:00.000Z' })
  updatedAt!: string;
}
