import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';
import { EnrollmentFilter } from '../interfaces/enrollment-filter.interface';
import { EnrollmentPagination } from '../interfaces/enrollment-pagination.interface';
import {
  CreateEnrollmentInput,
  EnrollmentRepositoryPort,
  UpdateEnrollmentInput,
} from '../interfaces/enrollment.repository.interface';
import { Enrollment, EnrollmentDocument } from '../schemas/enrollment.schema';

@Injectable()
export class MongooseEnrollmentRepository implements EnrollmentRepositoryPort {
  constructor(
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,
  ) {}

  async create(input: CreateEnrollmentInput): Promise<EnrollmentDocument> {
    const enrollment = new this.enrollmentModel({
      studentId: new Types.ObjectId(input.studentId),
      academicYearId: new Types.ObjectId(input.academicYearId),
      gradeId: new Types.ObjectId(input.gradeId),
      sectionId: new Types.ObjectId(input.sectionId),
      enrolledAt: input.enrolledAt,
      status: input.status ?? EnrollmentStatus.ACTIVE,
      notes: input.notes ?? null,
    });

    return enrollment.save();
  }

  findById(id: string): Promise<EnrollmentDocument | null> {
    return this.enrollmentModel.findById(id).exec();
  }

  findByStudentAndAcademicYear(
    studentId: string,
    academicYearId: string,
  ): Promise<EnrollmentDocument | null> {
    return this.enrollmentModel
      .findOne({
        studentId: new Types.ObjectId(studentId),
        academicYearId: new Types.ObjectId(academicYearId),
      })
      .exec();
  }

  async findMany(
    filter: EnrollmentFilter,
    pagination: EnrollmentPagination,
  ): Promise<EnrollmentDocument[]> {
    return this.enrollmentModel
      .find(this.buildFilter(filter))
      .sort({ enrolledAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: EnrollmentFilter): Promise<number> {
    return this.enrollmentModel.countDocuments(this.buildFilter(filter)).exec();
  }

  async updateById(id: string, input: UpdateEnrollmentInput): Promise<EnrollmentDocument | null> {
    const payload: Record<string, unknown> = { ...input };

    if (input.gradeId) {
      payload.gradeId = new Types.ObjectId(input.gradeId);
    }

    if (input.sectionId) {
      payload.sectionId = new Types.ObjectId(input.sectionId);
    }

    return this.enrollmentModel
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.enrollmentModel.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: EnrollmentFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.studentId) {
      query.studentId = new Types.ObjectId(filter.studentId);
    }

    if (filter.academicYearId) {
      query.academicYearId = new Types.ObjectId(filter.academicYearId);
    }

    if (filter.gradeId) {
      query.gradeId = new Types.ObjectId(filter.gradeId);
    }

    if (filter.sectionId) {
      query.sectionId = new Types.ObjectId(filter.sectionId);
    }

    if (filter.studentIds && filter.studentIds.length > 0) {
      query.studentId = {
        $in: filter.studentIds.map((id) => new Types.ObjectId(id)),
      };
    }

    return query;
  }
}
