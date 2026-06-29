import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';
import { Term, TermDocument } from '../schemas/term.schema';
import {
  TermFilter,
  TermPagination,
  TermRepositoryPort,
  CreateTermInput,
  UpdateTermInput,
} from './term.repository.interface';

@Injectable()
export class MongooseTermRepository implements TermRepositoryPort {
  constructor(@InjectModel(Term.name) private readonly model: Model<TermDocument>) {}

  async create(input: CreateTermInput): Promise<TermDocument> {
    return new this.model({
      ...input,
      status: input.status ?? AcademicStatus.ACTIVE,
    }).save();
  }

  findById(id: string): Promise<TermDocument | null> {
    return this.model.findById(id).exec();
  }

  async findMany(filter: TermFilter, pagination: TermPagination): Promise<TermDocument[]> {
    return this.model
      .find(this.buildFilter(filter))
      .sort({ termNumber: 1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: TermFilter): Promise<number> {
    return this.model.countDocuments(this.buildFilter(filter)).exec();
  }

  updateById(id: string, input: UpdateTermInput): Promise<TermDocument | null> {
    return this.model.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: TermFilter): Record<string, unknown> {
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
