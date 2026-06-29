import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'teacher@school.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'password-reset-token' })
  @IsString()
  @MinLength(10)
  token!: string;

  @ApiProperty({ example: 'NewStrongPassword123!' })
  @IsString()
  @MinLength(8)
  newPassword!: string;

  @ApiProperty({ example: 'NewStrongPassword123!' })
  @IsString()
  @MinLength(8)
  confirmNewPassword!: string;
}
