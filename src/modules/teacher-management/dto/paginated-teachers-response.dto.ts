import { ApiProperty } from '@nestjs/swagger';

import { TeacherResponseDto } from './teacher-response.dto';

class TeacherPaginationMetaDto {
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

export class PaginatedTeachersResponseDto {
  @ApiProperty({ type: [TeacherResponseDto] })
  items!: TeacherResponseDto[];

  @ApiProperty({ type: TeacherPaginationMetaDto })
  meta!: TeacherPaginationMetaDto;
}
