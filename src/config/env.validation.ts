import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  NODE_ENV!: string;

  @IsInt()
  @Min(1)
  PORT!: number;

  @IsString()
  @IsNotEmpty()
  MONGODB_URI!: string;

  @IsOptional()
  @IsString()
  MONGODB_DB_NAME?: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_EXPIRES_IN!: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_EXPIRES_IN!: string;

  @IsOptional()
  @IsString()
  APP_NAME?: string;

  @IsOptional()
  @IsString()
  CORS_ORIGINS?: string;

  @IsOptional()
  @IsString()
  LOG_LEVEL?: string;

  @IsOptional()
  @IsString()
  SWAGGER_PATH?: string;

  @IsOptional()
  @IsInt()
  @Min(1000)
  RATE_LIMIT_WINDOW_MS?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  RATE_LIMIT_LIMIT?: number;

  @IsOptional()
  @IsString()
  UPLOAD_DIR?: string;

  @IsOptional()
  @IsString()
  UPLOAD_PROFILE_PHOTOS_SUBDIR?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  UPLOAD_MAX_FILE_SIZE_BYTES?: number;

  @IsOptional()
  @IsString()
  UPLOAD_PUBLIC_BASE_PATH?: string;
}

function formatValidationErrors(
  errors: Array<{
    property: string;
    constraints?: Record<string, string>;
    children?: Array<any>;
  }>,
): string {
  return errors
    .map((error) => {
      const constraintMessages = error.constraints
        ? Object.values(error.constraints).join(', ')
        : 'invalid value';
      const childMessages = error.children?.length
        ? `: ${formatValidationErrors(error.children)}`
        : '';

      return `${error.property} ${constraintMessages}${childMessages}`;
    })
    .join('; ');
}

export function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const validatedConfig = plainToInstance(
    EnvironmentVariables,
    {
      ...config,
      PORT: Number.parseInt(String(config.PORT ?? '3000'), 10),
      RATE_LIMIT_WINDOW_MS: Number.parseInt(String(config.RATE_LIMIT_WINDOW_MS ?? '60000'), 10),
      RATE_LIMIT_LIMIT: Number.parseInt(String(config.RATE_LIMIT_LIMIT ?? '100'), 10),
      UPLOAD_MAX_FILE_SIZE_BYTES: Number.parseInt(
        String(config.UPLOAD_MAX_FILE_SIZE_BYTES ?? String(5 * 1024 * 1024)),
        10,
      ),
    },
    {
      enableImplicitConversion: true,
    },
  );

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${formatValidationErrors(errors)}`);
  }

  return config;
}
