import { ApiProperty } from '@nestjs/swagger';

import { EnrollmentResponseDto } from './enrollment-response.dto';

class EnrollmentPaginationMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalItems!: number;

  @ApiProperty()
  totalPages!: number;

  @ApiProperty()
  hasNextPage!: boolean;

  @ApiProperty()
  hasPreviousPage!: boolean;
}

export class PaginatedEnrollmentsResponseDto {
  @ApiProperty({ type: [EnrollmentResponseDto] })
  items!: EnrollmentResponseDto[];

  @ApiProperty({ type: EnrollmentPaginationMetaDto })
  meta!: EnrollmentPaginationMetaDto;
}
