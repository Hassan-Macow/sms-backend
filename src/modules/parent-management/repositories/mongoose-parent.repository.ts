import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ParentStatus } from '../enums/parent-status.enum';
import { ParentFilter } from '../interfaces/parent-filter.interface';
import { ParentPagination } from '../interfaces/parent-pagination.interface';
import {
  CreateParentInput,
  ParentRepositoryPort,
  UpdateParentInput,
} from '../interfaces/parent.repository.interface';
import { Parent, ParentDocument } from '../schemas/parent.schema';

@Injectable()
export class MongooseParentRepository implements ParentRepositoryPort {
  constructor(
    @InjectModel(Parent.name)
    private readonly parentModel: Model<ParentDocument>,
  ) {}

  async create(input: CreateParentInput): Promise<ParentDocument> {
    const parent = new this.parentModel({
      userId: new Types.ObjectId(input.userId),
      occupation: input.occupation ?? null,
      address: input.address ?? null,
      emergencyContacts: input.emergencyContacts ?? [],
      studentIds: (input.studentIds ?? []).map((id) => new Types.ObjectId(id)),
      status: input.status ?? ParentStatus.ACTIVE,
      isActive: input.status ? input.status !== ParentStatus.INACTIVE : true,
    });

    return parent.save();
  }

  findById(id: string): Promise<ParentDocument | null> {
    return this.parentModel.findById(id).exec();
  }

  findByUserId(userId: string): Promise<ParentDocument | null> {
    return this.parentModel.findOne({ userId: new Types.ObjectId(userId) }).exec();
  }

  async findByIds(ids: string[]): Promise<ParentDocument[]> {
    if (ids.length === 0) {
      return [];
    }

    const uniqueIds = [...new Set(ids)];
    return this.parentModel
      .find({ _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) } })
      .exec();
  }

  async findMany(filter: ParentFilter, pagination: ParentPagination): Promise<ParentDocument[]> {
    return this.parentModel
      .find(this.buildFilter(filter))
      .sort({ createdAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: ParentFilter): Promise<number> {
    return this.parentModel.countDocuments(this.buildFilter(filter)).exec();
  }

  async updateById(id: string, input: UpdateParentInput): Promise<ParentDocument | null> {
    const payload: Record<string, unknown> = { ...input };

    if (input.studentIds) {
      payload.studentIds = input.studentIds.map((value) => new Types.ObjectId(value));
    }

    if (input.status) {
      payload.isActive = input.status !== ParentStatus.INACTIVE;
    }

    return this.parentModel
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.parentModel.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: ParentFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.studentId) {
      query.studentIds = new Types.ObjectId(filter.studentId);
    }

    if (filter.search || (filter.userIds && filter.userIds.length > 0)) {
      const orConditions: Record<string, unknown>[] = [];

      if (filter.search) {
        const regex = new RegExp(filter.search, 'i');
        orConditions.push({ occupation: regex }, { address: regex });
      }

      if (filter.userIds && filter.userIds.length > 0) {
        orConditions.push({
          userId: { $in: filter.userIds.map((id) => new Types.ObjectId(id)) },
        });
      }

      query.$or = orConditions;
    }

    return query;
  }
}
