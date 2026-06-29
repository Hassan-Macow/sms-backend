import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';
import { Grade, GradeDocument } from '../schemas/grade.schema';
import {
  GradeFilter,
  GradePagination,
  GradeRepositoryPort,
  CreateGradeInput,
  UpdateGradeInput,
} from './grade.repository.interface';

@Injectable()
export class MongooseGradeRepository implements GradeRepositoryPort {
  constructor(@InjectModel(Grade.name) private readonly model: Model<GradeDocument>) {}

  async create(input: CreateGradeInput): Promise<GradeDocument> {
    return new this.model({
      ...input,
      status: input.status ?? AcademicStatus.ACTIVE,
    }).save();
  }

  findById(id: string): Promise<GradeDocument | null> {
    return this.model.findById(id).exec();
  }

  async findMany(filter: GradeFilter, pagination: GradePagination): Promise<GradeDocument[]> {
    return this.model
      .find(this.buildFilter(filter))
      .sort({ level: 1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: GradeFilter): Promise<number> {
    return this.model.countDocuments(this.buildFilter(filter)).exec();
  }

  updateById(id: string, input: UpdateGradeInput): Promise<GradeDocument | null> {
    return this.model.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: GradeFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) query.status = filter.status;
    if (filter.academicYearId) query.academicYearId = filter.academicYearId;
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      query.$or = [{ name: regex }];
    }

    return query;
  }
}
