import { ApiProperty } from '@nestjs/swagger';

import { PaginationMeta } from '../interfaces/pagination-meta.interface';
import { AcademicEntityResponseDto } from './academic-entity-response.dto';

export class PaginatedAcademicResponseDto {
  @ApiProperty({ type: [AcademicEntityResponseDto] })
  items!: AcademicEntityResponseDto[];

  @ApiProperty({ type: Object })
  meta!: PaginationMeta;
}
