import { ApiProperty } from '@nestjs/swagger';

export class SimpleMessageDto {
  @ApiProperty({ example: 'Operation completed successfully' })
  message!: string;
}
