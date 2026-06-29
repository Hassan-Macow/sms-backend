import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsMongoId } from 'class-validator';

export class AssignTeacherRelationsDto {
  @ApiProperty({ type: [String], example: ['665f4cb32fef0f1df5d2b111'] })
  @IsArray()
  @ArrayMaxSize(200)
  @IsMongoId({ each: true })
  relationIds!: string[];
}
