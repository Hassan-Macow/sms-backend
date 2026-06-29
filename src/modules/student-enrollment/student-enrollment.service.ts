import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { UserRole } from '../auth/enums/user-role.enum';
import { User, UserDocument } from '../auth/schemas/user.schema';
import {
  AcademicYear,
  AcademicYearDocument,
} from '../academic-structure/schemas/academic-year.schema';
import { Grade, GradeDocument } from '../academic-structure/schemas/grade.schema';
import { Section, SectionDocument } from '../academic-structure/schemas/section.schema';
import { Student, StudentDocument } from '../student-management/schemas/student.schema';
import { ENROLLMENT_REPOSITORY } from './constants/student-enrollment.constants';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { EnrollmentQueryDto } from './dto/enrollment-query.dto';
import { EnrollmentResponseDto } from './dto/enrollment-response.dto';
import { PaginatedEnrollmentsResponseDto } from './dto/paginated-enrollments-response.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { EnrollmentStatus } from './enums/enrollment-status.enum';
import { EnrollmentRepositoryPort } from './interfaces/enrollment.repository.interface';
import { EnrollmentDocument } from './schemas/enrollment.schema';

@Injectable()
export class StudentEnrollmentService {
  constructor(
    @Inject(ENROLLMENT_REPOSITORY)
    private readonly enrollmentRepository: EnrollmentRepositoryPort,
    @InjectModel(Student.name)
    private readonly studentModel: Model<StudentDocument>,
    @InjectModel(AcademicYear.name)
    private readonly academicYearModel: Model<AcademicYearDocument>,
    @InjectModel(Grade.name) private readonly gradeModel: Model<GradeDocument>,
    @InjectModel(Section.name)
    private readonly sectionModel: Model<SectionDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async createEnrollment(dto: CreateEnrollmentDto): Promise<EnrollmentResponseDto> {
    await this.ensureStudentExists(dto.studentId);
    await this.ensureNoDuplicateEnrollment(dto.studentId, dto.academicYearId);
    await this.validateEnrollmentHierarchy({
      academicYearId: dto.academicYearId,
      gradeId: dto.gradeId,
      sectionId: dto.sectionId,
    });

    try {
      const enrollment = await this.enrollmentRepository.create({
        studentId: dto.studentId,
        academicYearId: dto.academicYearId,
        gradeId: dto.gradeId,
        sectionId: dto.sectionId,
        enrolledAt: new Date(dto.enrolledAt),
        status: dto.status,
        notes: dto.notes,
      });

      await this.syncStudentPlacementIfCurrentYear(
        dto.studentId,
        dto.academicYearId,
        dto.gradeId,
        dto.sectionId,
      );

      return this.toResponse(enrollment);
    } catch (error) {
      this.handleDuplicateEnrollmentError(error);
      throw error;
    }
  }

  async listEnrollments(query: EnrollmentQueryDto): Promise<PaginatedEnrollmentsResponseDto> {
    const studentIds = query.search ? await this.findMatchingStudentIds(query.search) : undefined;

    if (query.search && studentIds && studentIds.length === 0) {
      return {
        items: [],
        meta: {
          page: query.page,
          limit: query.limit,
          totalItems: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };
    }

    const filter = {
      status: query.status,
      studentId: query.studentId,
      academicYearId: query.academicYearId,
      gradeId: query.gradeId,
      sectionId: query.sectionId,
      studentIds,
    };

    const [items, totalItems] = await Promise.all([
      this.enrollmentRepository.findMany(filter, {
        page: query.page,
        limit: query.limit,
      }),
      this.enrollmentRepository.count(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: await Promise.all(items.map((item) => this.toResponse(item))),
      meta: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1,
      },
    };
  }

  async getEnrollmentById(id: string): Promise<EnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findById(id);

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return this.toResponse(enrollment);
  }

  async updateEnrollment(id: string, dto: UpdateEnrollmentDto): Promise<EnrollmentResponseDto> {
    const existing = await this.enrollmentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Enrollment not found');
    }

    const gradeId = dto.gradeId ?? String(existing.gradeId);
    const sectionId = dto.sectionId ?? String(existing.sectionId);

    if (dto.gradeId || dto.sectionId) {
      await this.validateEnrollmentHierarchy({
        academicYearId: String(existing.academicYearId),
        gradeId,
        sectionId,
      });
    }

    const updated = await this.enrollmentRepository.updateById(id, {
      gradeId: dto.gradeId,
      sectionId: dto.sectionId,
      enrolledAt: dto.enrolledAt ? new Date(dto.enrolledAt) : undefined,
      status: dto.status,
      notes: dto.notes,
    });

    if (!updated) {
      throw new NotFoundException('Enrollment not found');
    }

    if (dto.gradeId || dto.sectionId) {
      await this.syncStudentPlacementIfCurrentYear(
        String(existing.studentId),
        String(existing.academicYearId),
        gradeId,
        sectionId,
      );
    }

    return this.toResponse(updated);
  }

  async deleteEnrollment(id: string): Promise<{ message: string }> {
    const existing = await this.enrollmentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Enrollment not found');
    }

    await this.enrollmentRepository.deleteById(id);

    return { message: 'Enrollment deleted successfully' };
  }

  async updateStatus(id: string, status: EnrollmentStatus): Promise<EnrollmentResponseDto> {
    const existing = await this.enrollmentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Enrollment not found');
    }

    const updated = await this.enrollmentRepository.updateById(id, { status });

    if (!updated) {
      throw new NotFoundException('Enrollment not found');
    }

    return this.toResponse(updated);
  }

  private async ensureStudentExists(studentId: string): Promise<void> {
    const student = await this.studentModel.findById(studentId).exec();

    if (!student) {
      throw new NotFoundException('Student not found');
    }
  }

  private async ensureNoDuplicateEnrollment(
    studentId: string,
    academicYearId: string,
    currentEnrollmentId?: string,
  ): Promise<void> {
    const existing = await this.enrollmentRepository.findByStudentAndAcademicYear(
      studentId,
      academicYearId,
    );

    if (existing && existing.id !== currentEnrollmentId) {
      throw new ConflictException('Student is already enrolled in this academic year');
    }
  }

  private async validateEnrollmentHierarchy(input: {
    academicYearId: string;
    gradeId: string;
    sectionId: string;
  }): Promise<void> {
    const [academicYear, grade, section] = await Promise.all([
      this.academicYearModel.findById(input.academicYearId).exec(),
      this.gradeModel.findById(input.gradeId).exec(),
      this.sectionModel.findById(input.sectionId).exec(),
    ]);

    if (!academicYear) {
      throw new BadRequestException('Academic year ID is invalid');
    }

    if (!grade) {
      throw new BadRequestException('Grade ID is invalid');
    }

    if (!section) {
      throw new BadRequestException('Section ID is invalid');
    }

    if (String(grade.academicYearId) !== input.academicYearId) {
      throw new BadRequestException('Grade does not belong to the selected academic year');
    }

    if (String(section.gradeId) !== input.gradeId) {
      throw new BadRequestException('Section does not belong to the selected grade');
    }

    if (String(section.academicYearId) !== input.academicYearId) {
      throw new BadRequestException('Section does not belong to the selected academic year');
    }
  }

  private async syncStudentPlacementIfCurrentYear(
    studentId: string,
    academicYearId: string,
    gradeId: string,
    sectionId: string,
  ): Promise<void> {
    const academicYear = await this.academicYearModel.findById(academicYearId).exec();

    if (!academicYear?.isCurrent) {
      return;
    }

    await this.studentModel
      .findByIdAndUpdate(studentId, {
        gradeId: new Types.ObjectId(gradeId),
        sectionId: new Types.ObjectId(sectionId),
      })
      .exec();
  }

  private async findMatchingStudentIds(search: string): Promise<string[]> {
    const regex = new RegExp(search, 'i');

    const [studentsByAdmission, users] = await Promise.all([
      this.studentModel.find({ admissionNumber: regex }).select('_id').exec(),
      this.userModel
        .find({
          role: UserRole.STUDENT,
          $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
        })
        .select('_id')
        .exec(),
    ]);

    const userIds = users.map((user) => user._id);
    const studentsByUser =
      userIds.length > 0
        ? await this.studentModel
            .find({ userId: { $in: userIds } })
            .select('_id')
            .exec()
        : [];

    const studentIds = new Set([
      ...studentsByAdmission.map((student) => String(student._id)),
      ...studentsByUser.map((student) => String(student._id)),
    ]);

    return [...studentIds];
  }

  private handleDuplicateEnrollmentError(error: unknown): void {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new ConflictException('Student is already enrolled in this academic year');
    }
  }

  private async toResponse(enrollment: EnrollmentDocument): Promise<EnrollmentResponseDto> {
    const [student, academicYear, grade, section] = await Promise.all([
      this.studentModel.findById(enrollment.studentId).exec(),
      this.academicYearModel.findById(enrollment.academicYearId).exec(),
      this.gradeModel.findById(enrollment.gradeId).exec(),
      this.sectionModel.findById(enrollment.sectionId).exec(),
    ]);

    if (!student) {
      throw new NotFoundException('Enrollment student not found');
    }

    if (!academicYear) {
      throw new NotFoundException('Enrollment academic year not found');
    }

    if (!grade) {
      throw new NotFoundException('Enrollment grade not found');
    }

    if (!section) {
      throw new NotFoundException('Enrollment section not found');
    }

    const user = await this.userModel.findById(student.userId).exec();

    if (!user) {
      throw new NotFoundException('Enrollment student user not found');
    }

    const withTimestamps = enrollment as EnrollmentDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: enrollment.id,
      studentId: String(enrollment.studentId),
      academicYearId: String(enrollment.academicYearId),
      gradeId: String(enrollment.gradeId),
      sectionId: String(enrollment.sectionId),
      student: {
        id: student.id,
        admissionNumber: student.admissionNumber,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      academicYear: {
        id: academicYear.id,
        name: academicYear.name,
        startYear: academicYear.startYear,
        endYear: academicYear.endYear,
        isCurrent: academicYear.isCurrent,
      },
      grade: {
        id: grade.id,
        name: grade.name,
        level: grade.level,
      },
      section: {
        id: section.id,
        name: section.name,
        capacity: section.capacity,
      },
      enrolledAt: enrollment.enrolledAt.toISOString().split('T')[0],
      status: enrollment.status,
      notes: enrollment.notes,
      createdAt: withTimestamps.createdAt
        ? new Date(withTimestamps.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: withTimestamps.updatedAt
        ? new Date(withTimestamps.updatedAt).toISOString()
        : new Date().toISOString(),
    };
  }
}
