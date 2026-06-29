import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { Roles } from './decorators/roles.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ForgotPasswordResponseDto } from './dto/forgot-password-response.dto';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SimpleMessageDto } from './dto/simple-message.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserRole } from './enums/user-role.enum';
import { AuthRequest } from './interfaces/auth-request.interface';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({
    summary: 'Authenticate a user and issue access and refresh tokens',
  })
  @ApiBody({ type: LoginDto })
  @ApiCreatedResponse({ type: AuthResponseDto })
  async login(@Body() dto: LoginDto, @Req() request: AuthRequest): Promise<AuthResponseDto> {
    return this.authService.login(dto, request.authContext);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Invalidate the current refresh token' })
  @ApiBody({ type: LogoutDto })
  @ApiOkResponse({ type: SimpleMessageDto })
  async logout(
    @CurrentUser('sub') userId: string,
    @Body() dto: LogoutDto,
    @Req() request: AuthRequest,
  ): Promise<SimpleMessageDto> {
    return this.authService.logout(userId, dto, request.authContext);
  }

  @Public()
  @Post('refresh-token')
  @ApiOperation({
    summary: 'Rotate the refresh token and issue a new token pair',
  })
  @ApiBody({ type: RefreshTokenDto })
  @ApiOkResponse({ type: AuthResponseDto })
  async refreshToken(
    @Body() dto: RefreshTokenDto,
    @Req() request: AuthRequest,
  ): Promise<AuthResponseDto> {
    return this.authService.refreshToken(dto, request.authContext);
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({ summary: 'Create a password reset token for the user' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse({ type: ForgotPasswordResponseDto })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Req() request: AuthRequest,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authService.forgotPassword(dto, request.authContext);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset the user password using a reset token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiOkResponse({ type: SimpleMessageDto })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Req() request: AuthRequest,
  ): Promise<SimpleMessageDto> {
    return this.authService.resetPassword(dto, request.authContext);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the current authenticated user password' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiOkResponse({ type: SimpleMessageDto })
  async changePassword(
    @CurrentUser('sub') userId: string,
    @Body() dto: ChangePasswordDto,
    @Req() request: AuthRequest,
  ): Promise<SimpleMessageDto> {
    return this.authService.changePassword(userId, dto, request.authContext);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return the current authenticated user profile' })
  @ApiOkResponse({ type: UserResponseDto })
  async profile(@CurrentUser('sub') userId: string): Promise<UserResponseDto> {
    return this.authService.getProfile(userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return the current admin profile' })
  @ApiOkResponse({ type: UserResponseDto })
  async adminProfile(@CurrentUser('sub') userId: string): Promise<UserResponseDto> {
    return this.authService.getAdminProfile(userId);
  }
}
