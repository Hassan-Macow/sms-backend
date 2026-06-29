import { ApiProperty } from '@nestjs/swagger';

import { StudentResponseDto } from './student-response.dto';

class StudentPaginationMetaDto {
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

export class PaginatedStudentsResponseDto {
  @ApiProperty({ type: [StudentResponseDto] })
  items!: StudentResponseDto[];

  @ApiProperty({ type: StudentPaginationMetaDto })
  meta!: StudentPaginationMetaDto;
}
