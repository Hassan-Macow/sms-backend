import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';
import { Subject, SubjectDocument } from '../schemas/subject.schema';
import {
  SubjectFilter,
  SubjectPagination,
  SubjectRepositoryPort,
  CreateSubjectInput,
  UpdateSubjectInput,
} from './subject.repository.interface';

@Injectable()
export class MongooseSubjectRepository implements SubjectRepositoryPort {
  constructor(@InjectModel(Subject.name) private readonly model: Model<SubjectDocument>) {}

  async create(input: CreateSubjectInput): Promise<SubjectDocument> {
    return new this.model({
      ...input,
      status: input.status ?? AcademicStatus.ACTIVE,
    }).save();
  }

  findById(id: string): Promise<SubjectDocument | null> {
    return this.model.findById(id).exec();
  }

  async findMany(filter: SubjectFilter, pagination: SubjectPagination): Promise<SubjectDocument[]> {
    return this.model
      .find(this.buildFilter(filter))
      .sort({ name: 1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: SubjectFilter): Promise<number> {
    return this.model.countDocuments(this.buildFilter(filter)).exec();
  }

  updateById(id: string, input: UpdateSubjectInput): Promise<SubjectDocument | null> {
    return this.model.findByIdAndUpdate(id, input, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: SubjectFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) query.status = filter.status;
    if (filter.academicYearId) query.academicYearId = filter.academicYearId;
    if (filter.gradeId) query.gradeIds = filter.gradeId;
    if (filter.sectionId) query.sectionIds = filter.sectionId;
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      query.$or = [{ name: regex }, { code: regex }];
    }

    return query;
  }
}
