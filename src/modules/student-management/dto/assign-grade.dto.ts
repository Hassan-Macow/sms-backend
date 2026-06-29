import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';

export class AssignGradeDto {
  @ApiProperty({ example: '665f4cb32fef0f1df5d2b111' })
  @IsMongoId()
  gradeId!: string;
}
