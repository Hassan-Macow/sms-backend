import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { TeacherFilter } from '../interfaces/teacher-filter.interface';
import { TeacherPagination } from '../interfaces/teacher-pagination.interface';
import {
  CreateTeacherInput,
  TeacherRepositoryPort,
  UpdateTeacherInput,
} from '../interfaces/teacher.repository.interface';
import { Teacher, TeacherDocument } from '../schemas/teacher.schema';

@Injectable()
export class MongooseTeacherRepository implements TeacherRepositoryPort {
  constructor(
    @InjectModel(Teacher.name)
    private readonly teacherModel: Model<TeacherDocument>,
  ) {}

  async create(input: CreateTeacherInput): Promise<TeacherDocument> {
    const teacher = new this.teacherModel({
      ...input,
      userId: new Types.ObjectId(input.userId),
      subjectIds: (input.subjectIds ?? []).map((id) => new Types.ObjectId(id)),
      sectionIds: (input.sectionIds ?? []).map((id) => new Types.ObjectId(id)),
      classIds: (input.classIds ?? []).map((id) => new Types.ObjectId(id)),
      bio: input.bio ?? null,
      isActive: input.status ? input.status !== 'INACTIVE' : true,
    });

    return teacher.save();
  }

  findById(id: string): Promise<TeacherDocument | null> {
    return this.teacherModel.findById(id).exec();
  }

  findByUserId(userId: string): Promise<TeacherDocument | null> {
    return this.teacherModel.findOne({ userId: new Types.ObjectId(userId) }).exec();
  }

  findByEmployeeId(employeeId: string): Promise<TeacherDocument | null> {
    return this.teacherModel.findOne({ employeeId }).exec();
  }

  async findMany(filter: TeacherFilter, pagination: TeacherPagination): Promise<TeacherDocument[]> {
    return this.teacherModel
      .find(this.buildFilter(filter))
      .sort({ createdAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: TeacherFilter): Promise<number> {
    return this.teacherModel.countDocuments(this.buildFilter(filter)).exec();
  }

  async updateById(id: string, input: UpdateTeacherInput): Promise<TeacherDocument | null> {
    const payload: Record<string, unknown> = {
      ...input,
    };

    if (input.subjectIds) {
      payload.subjectIds = input.subjectIds.map((value) => new Types.ObjectId(value));
    }

    if (input.sectionIds) {
      payload.sectionIds = input.sectionIds.map((value) => new Types.ObjectId(value));
    }

    if (input.classIds) {
      payload.classIds = input.classIds.map((value) => new Types.ObjectId(value));
    }

    if (input.status) {
      payload.isActive = input.status !== 'INACTIVE';
    }

    return this.teacherModel
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.teacherModel.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: TeacherFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.subjectId) {
      query.subjectIds = new Types.ObjectId(filter.subjectId);
    }

    if (filter.sectionId) {
      query.sectionIds = new Types.ObjectId(filter.sectionId);
    }

    if (filter.classId) {
      query.classIds = new Types.ObjectId(filter.classId);
    }

    if (filter.search || (filter.userIds && filter.userIds.length > 0)) {
      const orConditions: Record<string, unknown>[] = [];

      if (filter.search) {
        const regex = new RegExp(filter.search, 'i');
        orConditions.push(
          { employeeId: regex },
          { specialization: regex },
          { qualification: regex },
        );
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
