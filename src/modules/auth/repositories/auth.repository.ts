import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User, UserDocument } from '../schemas/user.schema';
import { AuthRepositoryPort, CreateUserInput } from './auth.repository.interface';

@Injectable()
export class MongooseAuthRepository implements AuthRepositoryPort {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(input: CreateUserInput): Promise<UserDocument> {
    const createdUser = new this.userModel({
      ...input,
      email: input.email.toLowerCase(),
    });

    return createdUser.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async setRefreshToken(userId: string, refreshTokenHash: string | null): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { refreshTokenHash }).exec();
  }

  async setPasswordResetToken(
    userId: string,
    resetTokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(userId, {
        resetPasswordTokenHash: resetTokenHash,
        resetPasswordTokenExpiresAt: expiresAt,
      })
      .exec();
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(userId, {
        passwordHash,
        passwordChangedAt: new Date(),
        refreshTokenHash: null,
      })
      .exec();
  }

  async updateLastLoginAt(userId: string, lastLoginAt: Date): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { lastLoginAt }).exec();
  }
}
