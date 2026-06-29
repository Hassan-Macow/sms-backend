import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { randomBytes } from 'crypto';

import { JwtPayload } from '../../infrastructure/auth/interfaces/jwt-payload.interface';
import { AUTH_BCRYPT_SALT_ROUNDS, AUTH_PASSWORD_RESET_TTL_MS } from './constants/auth.constants';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ForgotPasswordResponseDto } from './dto/forgot-password-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SimpleMessageDto } from './dto/simple-message.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { AuthRequestContext } from './interfaces/auth-request-context.interface';
import { AuthRepositoryPort } from './repositories/auth.repository.interface';
import { UserDocument } from './schemas/user.schema';
import { AUTH_REPOSITORY } from './constants/auth.constants';

interface TokenBundle {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepositoryPort,
  ) {}

  async login(dto: LoginDto, context?: AuthRequestContext): Promise<AuthResponseDto> {
    const user = await this.validateUserCredentials(dto.email, dto.password);
    const tokens = await this.issueTokens(user);
    const refreshTokenHash = await this.hashSecret(tokens.refreshToken);

    await this.authRepository.setRefreshToken(user.id, refreshTokenHash);
    await this.authRepository.updateLastLoginAt(user.id, new Date());

    this.logSecurityEvent('login', user.id, context);

    return {
      message: 'Authentication successful',
      user: this.toUserResponse(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: 'Bearer',
    };
  }

  async logout(
    userId: string,
    dto: LogoutDto,
    context?: AuthRequestContext,
  ): Promise<SimpleMessageDto> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.ensureRefreshTokenMatches(user, dto.refreshToken);
    await this.authRepository.setRefreshToken(user.id, null);

    this.logSecurityEvent('logout', user.id, context);

    return { message: 'Logged out successfully' };
  }

  async refreshToken(dto: RefreshTokenDto, context?: AuthRequestContext): Promise<AuthResponseDto> {
    const payload = await this.verifyRefreshToken(dto.refreshToken);
    const user = await this.authRepository.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.ensureRefreshTokenMatches(user, dto.refreshToken);

    const tokens = await this.issueTokens(user);
    const refreshTokenHash = await this.hashSecret(tokens.refreshToken);

    await this.authRepository.setRefreshToken(user.id, refreshTokenHash);

    this.logSecurityEvent('refresh-token', user.id, context);

    return {
      message: 'Token refreshed successfully',
      user: this.toUserResponse(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: 'Bearer',
    };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
    context?: AuthRequestContext,
  ): Promise<ForgotPasswordResponseDto> {
    const user = await this.authRepository.findByEmail(dto.email);

    if (!user || !user.isActive) {
      return {
        message: 'If the account exists, password reset instructions have been prepared.',
      };
    }

    const resetToken = randomBytes(32).toString('hex');
    const resetTokenHash = await this.hashSecret(resetToken);
    const expiresAt = new Date(Date.now() + AUTH_PASSWORD_RESET_TTL_MS);

    await this.authRepository.setPasswordResetToken(user.id, resetTokenHash, expiresAt);

    this.logSecurityEvent('forgot-password', user.id, context);

    return {
      message: 'If the account exists, password reset instructions have been prepared.',
      resetToken,
      resetTokenExpiresAt: expiresAt.toISOString(),
    };
  }

  async resetPassword(
    dto: ResetPasswordDto,
    context?: AuthRequestContext,
  ): Promise<SimpleMessageDto> {
    if (dto.newPassword !== dto.confirmNewPassword) {
      throw new BadRequestException('New password confirmation does not match');
    }

    const user = await this.authRepository.findByEmail(dto.email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid password reset token');
    }

    await this.ensurePasswordResetTokenMatches(user, dto.token);

    const passwordHash = await this.hashPassword(dto.newPassword);
    await this.authRepository.updatePassword(user.id, passwordHash);
    await this.authRepository.setPasswordResetToken(user.id, null, null);

    this.logSecurityEvent('reset-password', user.id, context);

    return { message: 'Password reset successfully' };
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    context?: AuthRequestContext,
  ): Promise<SimpleMessageDto> {
    if (dto.newPassword !== dto.confirmNewPassword) {
      throw new BadRequestException('New password confirmation does not match');
    }

    const user = await this.authRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    const currentPasswordMatches = await compare(dto.currentPassword, user.passwordHash);

    if (!currentPasswordMatches) {
      throw new UnauthorizedException('Current password is invalid');
    }

    const passwordHash = await this.hashPassword(dto.newPassword);
    await this.authRepository.updatePassword(user.id, passwordHash);

    this.logSecurityEvent('change-password', user.id, context);

    return { message: 'Password changed successfully' };
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.authRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    return this.toUserResponse(user);
  }

  async getAdminProfile(userId: string): Promise<UserResponseDto> {
    return this.getProfile(userId);
  }

  private async validateUserCredentials(email: string, password: string): Promise<UserDocument> {
    const user = await this.authRepository.findByEmail(email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await compare(password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }

  private async issueTokens(user: UserDocument): Promise<TokenBundle> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: [user.role],
      tokenType: 'access',
    };

    const accessToken = await this.jwtService.signAsync(
      payload as unknown as Record<string, unknown>,
      {
        secret: this.configService.getOrThrow<string>('jwt.secret'),
        expiresIn: this.configService.getOrThrow<string>('jwt.accessExpiresIn') as never,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        ...payload,
        tokenType: 'refresh',
      },
      {
        secret: this.configService.getOrThrow<string>('jwt.secret'),
        expiresIn: this.configService.getOrThrow<string>('jwt.refreshExpiresIn') as never,
      },
    );

    return { accessToken, refreshToken };
  }

  private async verifyRefreshToken(refreshToken: string): Promise<JwtPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('jwt.secret'),
      });

      if (payload.tokenType !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return payload;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async ensureRefreshTokenMatches(user: UserDocument, refreshToken: string): Promise<void> {
    if (!user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token is not active');
    }

    const matches = await compare(refreshToken, user.refreshTokenHash);

    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async ensurePasswordResetTokenMatches(user: UserDocument, token: string): Promise<void> {
    if (!user.resetPasswordTokenHash || !user.resetPasswordTokenExpiresAt) {
      throw new UnauthorizedException('Invalid password reset token');
    }

    if (user.resetPasswordTokenExpiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Password reset token has expired');
    }

    const matches = await compare(token, user.resetPasswordTokenHash);

    if (!matches) {
      throw new UnauthorizedException('Invalid password reset token');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    return hash(password, AUTH_BCRYPT_SALT_ROUNDS);
  }

  private async hashSecret(secret: string): Promise<string> {
    return hash(secret, AUTH_BCRYPT_SALT_ROUNDS);
  }

  private toUserResponse(user: UserDocument): UserResponseDto {
    const documentWithTimestamps = user as UserDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      phone: user.phone,
      profilePicture: user.profilePicture,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      isActive: user.isActive,
      createdAt: documentWithTimestamps.createdAt
        ? new Date(documentWithTimestamps.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: documentWithTimestamps.updatedAt
        ? new Date(documentWithTimestamps.updatedAt).toISOString()
        : new Date().toISOString(),
    };
  }

  private logSecurityEvent(event: string, userId: string, context?: AuthRequestContext): void {
    const requestId = context?.requestId ?? 'unknown';
    const sourceIp = context?.ip ?? 'unknown';

    this.logger.log(`${event} for user ${userId} | requestId=${requestId} | ip=${sourceIp}`);
  }
}
