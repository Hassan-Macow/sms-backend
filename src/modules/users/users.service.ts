import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcrypt';

import { AUTH_BCRYPT_SALT_ROUNDS } from '../auth/constants/auth.constants';
import { UserRole } from '../auth/enums/user-role.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserStatus } from './enums/user-status.enum';
import { USER_REPOSITORY } from './constants/users.constants';
import { UserDocument } from './schemas/user.schema';
import { UsersRepositoryPort } from './interfaces/users.repository.interface';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly usersRepository: UsersRepositoryPort,
  ) {}

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    await this.assertEmailIsUnique(dto.email);

    const passwordHash = await this.hashPassword(dto.password);
    const user = await this.usersRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
      phone: dto.phone ?? null,
      role: dto.role,
      status: dto.status ?? UserStatus.ACTIVE,
      profilePicture: dto.profilePicture ?? null,
    });

    return this.toResponse(user);
  }

  async findAll(query: ListUsersQueryDto): Promise<{
    items: UserResponseDto[];
    meta: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  }> {
    const filter = {
      search: query.search,
      role: query.role,
      status: query.status,
    };

    const [items, totalItems] = await Promise.all([
      this.usersRepository.findMany(filter, {
        page: query.page,
        limit: query.limit,
      }),
      this.usersRepository.count(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: items.map((item) => this.toResponse(item)),
      meta: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1,
      },
    };
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toResponse(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.usersRepository.findById(id);

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email !== existingUser.email) {
      await this.assertEmailIsUnique(dto.email, id);
    }

    const passwordHash = dto.password ? await this.hashPassword(dto.password) : undefined;

    const updatedUser = await this.usersRepository.updateById(id, {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
      phone: dto.phone ?? undefined,
      role: dto.role,
      status: dto.status,
      profilePicture: dto.profilePicture ?? undefined,
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return this.toResponse(updatedUser);
  }

  async remove(id: string): Promise<{ message: string }> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersRepository.deleteById(id);

    return { message: 'User deleted successfully' };
  }

  private async assertEmailIsUnique(email: string, currentUserId?: string): Promise<void> {
    const existingUser = await this.usersRepository.findByEmail(email);

    if (existingUser && existingUser.id !== currentUserId) {
      throw new ConflictException('Email already exists');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    if (password.trim().length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long');
    }

    return hash(password, AUTH_BCRYPT_SALT_ROUNDS);
  }

  private toResponse(user: UserDocument): UserResponseDto {
    const documentWithTimestamps = user as UserDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role as UserRole,
      status: user.status as UserStatus,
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
}
