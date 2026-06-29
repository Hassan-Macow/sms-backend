import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class LogoutDto {
  @ApiProperty({ example: 'refresh-token-value' })
  @IsString()
  @MinLength(10)
  refreshToken!: string;
}
