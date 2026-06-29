import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';

import { UploadConfiguration } from '../../../config/upload.config';
import { PROFILE_PHOTO_ALLOWED_MIME_TYPES } from '../constants/student-management.constants';

@Injectable()
export class ProfilePhotoUploadService {
  private readonly uploadConfig: UploadConfiguration;

  constructor(configService: ConfigService) {
    this.uploadConfig = configService.get<UploadConfiguration>('upload', {
      directory: 'uploads',
      profilePhotosSubdir: 'profile-photos',
      maxFileSizeBytes: 5 * 1024 * 1024,
      publicBasePath: '/uploads',
    });
    this.ensureUploadDirectoryExists();
  }

  getProfilePhotosDirectory(): string {
    return join(process.cwd(), this.uploadConfig.directory, this.uploadConfig.profilePhotosSubdir);
  }

  getMaxFileSizeBytes(): number {
    return this.uploadConfig.maxFileSizeBytes;
  }

  getAllowedMimeTypes(): readonly string[] {
    return PROFILE_PHOTO_ALLOWED_MIME_TYPES;
  }

  validateUploadedFile(file: Express.Multer.File | undefined): Express.Multer.File {
    if (!file) {
      throw new BadRequestException('Profile photo file is required');
    }

    if (
      !PROFILE_PHOTO_ALLOWED_MIME_TYPES.includes(
        file.mimetype as (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number],
      )
    ) {
      throw new BadRequestException('Profile photo must be a JPEG, PNG, or WebP image');
    }

    if (file.size > this.uploadConfig.maxFileSizeBytes) {
      throw new BadRequestException(
        `Profile photo must not exceed ${Math.floor(this.uploadConfig.maxFileSizeBytes / (1024 * 1024))}MB`,
      );
    }

    return file;
  }

  buildPublicUrl(filename: string): string {
    return `${this.uploadConfig.publicBasePath}/${this.uploadConfig.profilePhotosSubdir}/${filename}`;
  }

  generateStoredFilename(originalName: string): string {
    const extension = extname(originalName).toLowerCase() || '.jpg';
    return `${randomUUID()}${extension}`;
  }

  deleteStoredFile(publicUrl: string | null | undefined): void {
    if (!publicUrl || !publicUrl.startsWith(this.uploadConfig.publicBasePath)) {
      return;
    }

    const relativePath = publicUrl.replace(`${this.uploadConfig.publicBasePath}/`, '');
    const absolutePath = join(process.cwd(), this.uploadConfig.directory, relativePath);

    if (existsSync(absolutePath)) {
      unlinkSync(absolutePath);
    }
  }

  private ensureUploadDirectoryExists(): void {
    const directory = this.getProfilePhotosDirectory();

    if (!existsSync(directory)) {
      mkdirSync(directory, { recursive: true });
    }
  }
}
