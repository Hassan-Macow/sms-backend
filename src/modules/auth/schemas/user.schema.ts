import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../../users/enums/user-status.enum';

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, trim: true })
  firstName!: string;

  @Prop({ required: true, trim: true })
  lastName!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  })
  email!: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ trim: true, default: null })
  phone!: string | null;

  @Prop({ required: true, enum: UserRole, index: true })
  role!: UserRole;

  @Prop({
    required: true,
    enum: UserStatus,
    default: UserStatus.ACTIVE,
    index: true,
  })
  status!: UserStatus;

  @Prop({ default: null })
  profilePicture!: string | null;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: null })
  refreshTokenHash!: string | null;

  @Prop({ default: null })
  resetPasswordTokenHash!: string | null;

  @Prop({ default: null })
  resetPasswordTokenExpiresAt!: Date | null;

  @Prop({ default: null })
  passwordChangedAt!: Date | null;

  @Prop({ default: null })
  lastLoginAt!: Date | null;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
