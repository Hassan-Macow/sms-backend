import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { StudentFilter } from '../interfaces/student-filter.interface';
import { StudentPagination } from '../interfaces/student-pagination.interface';
import {
  CreateStudentInput,
  StudentRepositoryPort,
  UpdateStudentInput,
} from '../interfaces/student.repository.interface';
import { Student, StudentDocument } from '../schemas/student.schema';
import { StudentStatus } from '../enums/student-status.enum';

@Injectable()
export class MongooseStudentRepository implements StudentRepositoryPort {
  constructor(
    @InjectModel(Student.name)
    private readonly studentModel: Model<StudentDocument>,
  ) {}

  async create(input: CreateStudentInput): Promise<StudentDocument> {
    const student = new this.studentModel({
      userId: new Types.ObjectId(input.userId),
      admissionNumber: input.admissionNumber,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      gradeId: input.gradeId ? new Types.ObjectId(input.gradeId) : null,
      sectionId: input.sectionId ? new Types.ObjectId(input.sectionId) : null,
      parentIds: (input.parentIds ?? []).map((id) => new Types.ObjectId(id)),
      enrollmentDate: input.enrollmentDate,
      address: input.address ?? null,
      emergencyContact: input.emergencyContact ?? null,
      status: input.status ?? StudentStatus.ACTIVE,
      isActive: input.status ? input.status === StudentStatus.ACTIVE : true,
    });

    return student.save();
  }

  findById(id: string): Promise<StudentDocument | null> {
    return this.studentModel.findById(id).exec();
  }

  findByUserId(userId: string): Promise<StudentDocument | null> {
    return this.studentModel.findOne({ userId: new Types.ObjectId(userId) }).exec();
  }

  findByAdmissionNumber(admissionNumber: string): Promise<StudentDocument | null> {
    return this.studentModel.findOne({ admissionNumber }).exec();
  }

  async findMany(filter: StudentFilter, pagination: StudentPagination): Promise<StudentDocument[]> {
    return this.studentModel
      .find(this.buildFilter(filter))
      .sort({ createdAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .exec();
  }

  count(filter: StudentFilter): Promise<number> {
    return this.studentModel.countDocuments(this.buildFilter(filter)).exec();
  }

  async updateById(id: string, input: UpdateStudentInput): Promise<StudentDocument | null> {
    const payload: Record<string, unknown> = { ...input };

    if (input.gradeId !== undefined) {
      payload.gradeId = input.gradeId ? new Types.ObjectId(input.gradeId) : null;
    }

    if (input.sectionId !== undefined) {
      payload.sectionId = input.sectionId ? new Types.ObjectId(input.sectionId) : null;
    }

    if (input.parentIds) {
      payload.parentIds = input.parentIds.map((value) => new Types.ObjectId(value));
    }

    if (input.status) {
      payload.isActive = input.status === StudentStatus.ACTIVE;
    }

    return this.studentModel
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();
  }

  async deleteById(id: string): Promise<void> {
    await this.studentModel.findByIdAndDelete(id).exec();
  }

  private buildFilter(filter: StudentFilter): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.gender) {
      query.gender = filter.gender;
    }

    if (filter.gradeId) {
      query.gradeId = new Types.ObjectId(filter.gradeId);
    }

    if (filter.sectionId) {
      query.sectionId = new Types.ObjectId(filter.sectionId);
    }

    if (filter.parentId) {
      query.parentIds = new Types.ObjectId(filter.parentId);
    }

    if (filter.search || (filter.userIds && filter.userIds.length > 0)) {
      const orConditions: Record<string, unknown>[] = [];

      if (filter.search) {
        const regex = new RegExp(filter.search, 'i');
        orConditions.push(
          { admissionNumber: regex },
          { address: regex },
          { emergencyContact: regex },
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
