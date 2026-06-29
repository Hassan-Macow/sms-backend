import { ApiProperty } from '@nestjs/swagger';

import { ParentResponseDto } from './parent-response.dto';

class ParentPaginationMetaDto {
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

export class PaginatedParentsResponseDto {
  @ApiProperty({ type: [ParentResponseDto] })
  items!: ParentResponseDto[];

  @ApiProperty({ type: ParentPaginationMetaDto })
  meta!: ParentPaginationMetaDto;
}
