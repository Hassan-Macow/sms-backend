# School Management System Backend

Backend API for a School Management System built with NestJS, MongoDB, Mongoose, JWT authentication, role-based access control, Swagger documentation, and a modular clean architecture style.

The API currently includes authentication, user management, academic structure, teacher management, parent management, student management, profile photo uploads, and student enrollment workflows.

## Installation

```bash
npm install
```

## Development

```bash
npm run start:dev
```

The API is served with the global prefix `/api`. Swagger documentation is available at `/docs` by default, so a local development server exposes it at:

```text
http://localhost:3000/docs
```

## Production Build

```bash
npm run build
npm run start:prod
```

## Environment Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI`, `JWT_SECRET`, and any environment-specific values.
3. Start the server with `npm run start:dev`.

Important environment variables:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment, for example `development` or `production`. |
| `PORT` | HTTP port for the NestJS app. |
| `APP_NAME` | Name shown in Swagger and logs. |
| `MONGODB_URI` | MongoDB connection string. |
| `MONGODB_DB_NAME` | Optional database name override. |
| `JWT_SECRET` | Secret used to sign access and refresh tokens. Use a long random value in production. |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime, for example `15m`. |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime, for example `7d`. |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins. Add the Cloudflare frontend URL before deployment. |
| `SWAGGER_PATH` | Swagger route path, default `docs`. |
| `UPLOAD_DIR` | Local upload root directory. |
| `UPLOAD_PROFILE_PHOTOS_SUBDIR` | Subdirectory for profile photos. |
| `UPLOAD_MAX_FILE_SIZE_BYTES` | Maximum upload size in bytes. |
| `UPLOAD_PUBLIC_BASE_PATH` | Public URL prefix for uploaded files. |

For a Cloudflare-hosted frontend, set `CORS_ORIGINS` to the exact frontend origin, for example:

```env
CORS_ORIGINS=https://sobet-school.hsnmac7.workers.dev
```

Use the origin only, without a trailing slash.

## Folder Structure

### `src`
Application source root for the NestJS backend.

### `src/common`
Cross-cutting HTTP helpers such as global filters, guards, pipes, interceptors, and shared exceptions.

### `src/config`
Typed configuration loaders and environment validation for the Config Module.

### `src/core`
Clean architecture primitives such as repository contracts, entities, errors, and value objects.

### `src/infrastructure`
Concrete adapters for MongoDB/Mongoose, JWT/Passport auth, and Winston logging.

### `src/modules`
Feature modules for auth, users, academic structure, teachers, parents, students, and enrollments.

### `test`
Placeholder for integration and end-to-end tests.

## Modules Included

- `AuthModule`: login, logout, refresh token, password reset, password change, and current profile endpoints.
- `UsersModule`: user CRUD for administrative roles.
- `AcademicStructureModule`: academic years, terms, grades, sections, and subjects.
- `TeacherManagementModule`: teacher profiles, teacher-with-user creation, assignments, statuses, and self-profile endpoints.
- `ParentManagementModule`: parent profiles, emergency contacts, student assignment, statuses, and self-profile endpoints.
- `StudentManagementModule`: student profiles, student-with-user creation, parent/grade/section assignment, status updates, and profile photo uploads.
- `StudentEnrollmentModule`: enrollment CRUD, status updates, hierarchy validation, and current-year student placement syncing.

## Production Notes

- Keep `.env`, `.env.local`, and other secret files out of Git.
- Do not commit `node_modules`, `dist`, coverage output, uploads, or TypeScript build info files.
- Set `NODE_ENV=production` and provide a strong `JWT_SECRET` before deploying.
- Configure `CORS_ORIGINS` with only the live frontend origins.
- Password reset currently returns a reset token in the API response for development convenience. For production, connect it to email or SMS delivery and avoid exposing the token directly in API clients.

## Useful Scripts

```bash
npm run build
npm run lint
npm run test
npm run format
```
