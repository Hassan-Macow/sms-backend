import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';

import {
  PROFILE_PHOTO_ALLOWED_MIME_TYPES,
  PROFILE_PHOTO_MAX_SIZE_BYTES,
} from '../constants/student-management.constants';

function getProfilePhotosDirectory(): string {
  const directory = join(
    process.cwd(),
    process.env.UPLOAD_DIR ?? 'uploads',
    process.env.UPLOAD_PROFILE_PHOTOS_SUBDIR ?? 'profile-photos',
  );

  if (!existsSync(directory)) {
    mkdirSync(directory, { recursive: true });
  }

  return directory;
}

function getMaxFileSizeBytes(): number {
  return Number.parseInt(
    process.env.UPLOAD_MAX_FILE_SIZE_BYTES ?? String(PROFILE_PHOTO_MAX_SIZE_BYTES),
    10,
  );
}

export function createProfilePhotoMulterOptions(): MulterOptions {
  return {
    storage: diskStorage({
      destination: (_request: Express.Request, _file: Express.Multer.File, callback) => {
        callback(null, getProfilePhotosDirectory());
      },
      filename: (_request: Express.Request, file: Express.Multer.File, callback) => {
        const extension = extname(file.originalname).toLowerCase() || '.jpg';
        callback(null, `${randomUUID()}${extension}`);
      },
    }),
    limits: {
      fileSize: getMaxFileSizeBytes(),
    },
    fileFilter: (_request, file, callback) => {
      if (
        !PROFILE_PHOTO_ALLOWED_MIME_TYPES.includes(
          file.mimetype as (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number],
        )
      ) {
        callback(
          new BadRequestException('Profile photo must be a JPEG, PNG, or WebP image'),
          false,
        );
        return;
      }

      callback(null, true);
    },
  };
}
