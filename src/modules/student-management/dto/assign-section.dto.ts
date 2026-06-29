import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';

export class AssignSectionDto {
  @ApiProperty({ example: '665f4cb32fef0f1df5d2b112' })
  @IsMongoId()
  sectionId!: string;
}
