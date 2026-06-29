import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { UserRole } from '../../auth/enums/user-role.enum';
import { UserFilter } from '../interfaces/user-filter.interface';
import { UserPagination } from '../interfaces/user-pagination.interface';
import {
  CreateUserInput,
  UpdateUserInput,
  UsersRepositoryPort,
} from '../interfaces/users.repository.interface';
import { User, UserDocument } from '../schemas/user.schema';
import { UserStatus } from '../enums/user-status.enum';

@Injectable()
export class MongooseUsersRepository implements UsersRepositoryPort {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(input: CreateUserInput): Promise<UserDocument> {
    const createdUser = new this.userModel({
      ...input,
      email: input.email.toLowerCase(),
      phone: input.phone ?? null,
      profilePicture: input.profilePicture ?? null,
      status: input.status ?? UserStatus.ACTIVE,
    });

    return createdUser.save();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findMany(filter: UserFilter, pagination: UserPagination): Promise<UserDocument[]> {
    return this.userModel
      .find(this.buildFilter(filter))
      .sort({ createdAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  async count(filter: UserFilter): Promise<number> {
    return this.userModel.countDocuments(this.buildFilter(filter)).exec();
  }

  async updateById(id: string, input: UpdateUserInput): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: UserFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.role) {
      query.role = filter.role as UserRole;
    }

    if (filter.status) {
      query.status = filter.status as UserStatus;
    }

    if (filter.search) {
      const searchRegex = new RegExp(filter.search, 'i');
      query.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ];
    }

    return query;
  }
}
