import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';
import { AcademicYear, AcademicYearDocument } from '../schemas/academic-year.schema';
import {
  AcademicYearFilter,
  AcademicYearPagination,
  AcademicYearRepositoryPort,
  CreateAcademicYearInput,
  UpdateAcademicYearInput,
} from './academic-year.repository.interface';

@Injectable()
export class MongooseAcademicYearRepository implements AcademicYearRepositoryPort {
  constructor(
    @InjectModel(AcademicYear.name)
    private readonly model: Model<AcademicYearDocument>,
  ) {}

  async create(input: CreateAcademicYearInput): Promise<AcademicYearDocument> {
    return new this.model({
      ...input,
      status: input.status ?? AcademicStatus.ACTIVE,
    }).save();
  }

  findById(id: string): Promise<AcademicYearDocument | null> {
    return this.model.findById(id).exec();
  }

  async findMany(
    filter: AcademicYearFilter,
    pagination: AcademicYearPagination,
  ): Promise<AcademicYearDocument[]> {
    return this.model
      .find(this.buildFilter(filter))
      .sort({ startYear: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: AcademicYearFilter): Promise<number> {
    return this.model.countDocuments(this.buildFilter(filter)).exec();
  }

  updateById(id: string, input: UpdateAcademicYearInput): Promise<AcademicYearDocument | null> {
    return this.model.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: AcademicYearFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) query.status = filter.status;
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      query.$or = [{ name: regex }];
    }

    return query;
  }
}
