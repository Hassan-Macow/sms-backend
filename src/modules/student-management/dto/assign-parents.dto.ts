import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsMongoId } from 'class-validator';

export class AssignParentsDto {
  @ApiProperty({ type: [String], example: ['665f4cb32fef0f1df5d2b113'] })
  @IsArray()
  @ArrayMaxSize(10)
  @IsMongoId({ each: true })
  parentIds!: string[];
}
