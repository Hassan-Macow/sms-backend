import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ForgotPasswordResponseDto {
  @ApiProperty({
    example: 'If the account exists, password reset instructions have been prepared.',
  })
  message!: string;

  @ApiPropertyOptional({ example: 'password-reset-token' })
  resetToken?: string;

  @ApiPropertyOptional({ example: '2026-06-28T10:00:00.000Z' })
  resetTokenExpiresAt?: string;
}
