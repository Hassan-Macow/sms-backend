import { registerAs } from '@nestjs/config';

export interface UploadConfiguration {
  directory: string;
  profilePhotosSubdir: string;
  maxFileSizeBytes: number;
  publicBasePath: string;
}

export default registerAs('upload', (): UploadConfiguration => ({
  directory: process.env.UPLOAD_DIR ?? 'uploads',
  profilePhotosSubdir: process.env.UPLOAD_PROFILE_PHOTOS_SUBDIR ?? 'profile-photos',
  maxFileSizeBytes: Number.parseInt(
    process.env.UPLOAD_MAX_FILE_SIZE_BYTES ?? String(5 * 1024 * 1024),
    10,
  ),
  publicBasePath: process.env.UPLOAD_PUBLIC_BASE_PATH ?? '/uploads',
}));
