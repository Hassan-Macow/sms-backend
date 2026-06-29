import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';
import { Section, SectionDocument } from '../schemas/section.schema';
import {
  SectionFilter,
  SectionPagination,
  SectionRepositoryPort,
  CreateSectionInput,
  UpdateSectionInput,
} from './section.repository.interface';

@Injectable()
export class MongooseSectionRepository implements SectionRepositoryPort {
  constructor(@InjectModel(Section.name) private readonly model: Model<SectionDocument>) {}

  async create(input: CreateSectionInput): Promise<SectionDocument> {
    return new this.model({
      ...input,
      status: input.status ?? AcademicStatus.ACTIVE,
    }).save();
  }

  findById(id: string): Promise<SectionDocument | null> {
    return this.model.findById(id).exec();
  }

  async findMany(filter: SectionFilter, pagination: SectionPagination): Promise<SectionDocument[]> {
    return this.model
      .find(this.buildFilter(filter))
      .sort({ name: 1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: SectionFilter): Promise<number> {
    return this.model.countDocuments(this.buildFilter(filter)).exec();
  }

  updateById(id: string, input: UpdateSectionInput): Promise<SectionDocument | null> {
    return this.model.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: SectionFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) query.status = filter.status;
    if (filter.academicYearId) query.academicYearId = filter.academicYearId;
    if (filter.gradeId) query.gradeId = filter.gradeId;
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      query.$or = [{ name: regex }];
    }

    return query;
  }
}
