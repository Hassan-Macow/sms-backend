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
import { Grade, GradeDocument } from '../academic-structure/schemas/grade.schema';
import { Section, SectionDocument } from '../academic-structure/schemas/section.schema';
import { Subject, SubjectDocument } from '../academic-structure/schemas/subject.schema';
import { UserStatus } from '../users/enums/user-status.enum';
import { UsersService } from '../users/users.service';
import { TEACHER_REPOSITORY } from './constants/teacher-management.constants';
import { AssignTeacherRelationsDto } from './dto/assign-relations.dto';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { CreateTeacherWithUserDto } from './dto/create-teacher-with-user.dto';
import { PaginatedTeachersResponseDto } from './dto/paginated-teachers-response.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import { TeacherResponseDto } from './dto/teacher-response.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { UpdateTeacherProfileDto } from './dto/update-teacher-profile.dto';
import { TeacherStatus } from './enums/teacher-status.enum';
import { TeacherRepositoryPort } from './interfaces/teacher.repository.interface';
import { TeacherDocument } from './schemas/teacher.schema';

@Injectable()
export class TeacherManagementService {
  constructor(
    @Inject(TEACHER_REPOSITORY)
    private readonly teacherRepository: TeacherRepositoryPort,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Subject.name)
    private readonly subjectModel: Model<SubjectDocument>,
    @InjectModel(Section.name)
    private readonly sectionModel: Model<SectionDocument>,
    @InjectModel(Grade.name) private readonly gradeModel: Model<GradeDocument>,
    private readonly usersService: UsersService,
  ) {}

  async createTeacher(dto: CreateTeacherDto): Promise<TeacherResponseDto> {
    await this.ensureTeacherUser(dto.userId);
    await this.ensureEmployeeIdUnique(dto.employeeId);
    await this.ensureTeacherNotExistsForUser(dto.userId);

    await this.validateSubjectIds(dto.subjectIds ?? []);
    await this.validateSectionIds(dto.sectionIds ?? []);
    await this.validateClassIds(dto.classIds ?? []);

    const teacher = await this.teacherRepository.create(dto);
    return this.toResponse(teacher);
  }

  async createTeacherWithUser(dto: CreateTeacherWithUserDto): Promise<TeacherResponseDto> {
    const user = await this.usersService.create({
      firstName: dto.user.firstName,
      lastName: dto.user.lastName,
      email: dto.user.email,
      password: dto.user.password,
      phone: dto.user.phone,
      role: UserRole.TEACHER,
      profilePicture: dto.user.profilePicture,
      status: this.mapTeacherStatusToUserStatus(dto.status ?? TeacherStatus.ACTIVE),
    });

    await this.ensureEmployeeIdUnique(dto.employeeId);

    await this.validateSubjectIds(dto.subjectIds ?? []);
    await this.validateSectionIds(dto.sectionIds ?? []);
    await this.validateClassIds(dto.classIds ?? []);

    const teacher = await this.teacherRepository.create({
      userId: user.id,
      employeeId: dto.employeeId,
      qualification: dto.qualification,
      specialization: dto.specialization,
      bio: dto.bio,
      subjectIds: dto.subjectIds,
      sectionIds: dto.sectionIds,
      classIds: dto.classIds,
      status: dto.status,
    });

    return this.toResponse(teacher);
  }

  async listTeachers(query: TeacherQueryDto): Promise<PaginatedTeachersResponseDto> {
    const userIds = query.search ? await this.findMatchingTeacherUserIds(query.search) : undefined;

    const filter = {
      search: query.search,
      status: query.status,
      subjectId: query.subjectId,
      sectionId: query.sectionId,
      classId: query.classId,
      userIds,
    };

    const [items, totalItems] = await Promise.all([
      this.teacherRepository.findMany(filter, {
        page: query.page,
        limit: query.limit,
      }),
      this.teacherRepository.count(filter),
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

  async getTeacherById(id: string): Promise<TeacherResponseDto> {
    const teacher = await this.teacherRepository.findById(id);

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    return this.toResponse(teacher);
  }

  async updateTeacher(id: string, dto: UpdateTeacherDto): Promise<TeacherResponseDto> {
    const existing = await this.teacherRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Teacher not found');
    }

    if (dto.employeeId && dto.employeeId !== existing.employeeId) {
      await this.ensureEmployeeIdUnique(dto.employeeId, id);
    }

    if (dto.subjectIds) {
      await this.validateSubjectIds(dto.subjectIds);
    }

    if (dto.sectionIds) {
      await this.validateSectionIds(dto.sectionIds);
    }

    if (dto.classIds) {
      await this.validateClassIds(dto.classIds);
    }

    const updated = await this.teacherRepository.updateById(id, dto);

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    if (dto.status) {
      await this.syncLinkedUserStatus(String(existing.userId), dto.status);
    }

    return this.toResponse(updated);
  }

  async deleteTeacher(id: string): Promise<{ message: string }> {
    const existing = await this.teacherRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Teacher not found');
    }

    await this.teacherRepository.deleteById(id);
    await this.userModel
      .findByIdAndUpdate(existing.userId, {
        status: UserStatus.INACTIVE,
        isActive: false,
      })
      .exec();

    return { message: 'Teacher deleted successfully' };
  }

  async assignSubjects(id: string, dto: AssignTeacherRelationsDto): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);
    await this.validateSubjectIds(dto.relationIds);

    const updated = await this.teacherRepository.updateById(teacher.id, {
      subjectIds: dto.relationIds,
    });

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    return this.toResponse(updated);
  }

  async assignSections(id: string, dto: AssignTeacherRelationsDto): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);
    await this.validateSectionIds(dto.relationIds);

    const updated = await this.teacherRepository.updateById(teacher.id, {
      sectionIds: dto.relationIds,
    });

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    return this.toResponse(updated);
  }

  async assignClasses(id: string, dto: AssignTeacherRelationsDto): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);
    await this.validateClassIds(dto.relationIds);

    const updated = await this.teacherRepository.updateById(teacher.id, {
      classIds: dto.relationIds,
    });

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    return this.toResponse(updated);
  }

  async updateStatus(id: string, status: TeacherStatus): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);

    const updated = await this.teacherRepository.updateById(teacher.id, {
      status,
    });

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    await this.syncLinkedUserStatus(String(teacher.userId), status);

    return this.toResponse(updated);
  }

  async getProfile(id: string): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);
    return this.toResponse(teacher);
  }

  async getMyProfile(userId: string): Promise<TeacherResponseDto> {
    const teacher = await this.teacherRepository.findByUserId(userId);

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found for current user');
    }

    return this.toResponse(teacher);
  }

  async updateProfile(id: string, dto: UpdateTeacherProfileDto): Promise<TeacherResponseDto> {
    const teacher = await this.ensureTeacherExists(id);

    const updated = await this.teacherRepository.updateById(teacher.id, {
      qualification: dto.qualification,
      specialization: dto.specialization,
      bio: dto.bio,
    });

    if (!updated) {
      throw new NotFoundException('Teacher not found');
    }

    if (dto.phone !== undefined || dto.profilePicture !== undefined) {
      await this.userModel
        .findByIdAndUpdate(teacher.userId, {
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
          ...(dto.profilePicture !== undefined ? { profilePicture: dto.profilePicture } : {}),
        })
        .exec();
    }

    return this.toResponse(updated);
  }

  async updateMyProfile(userId: string, dto: UpdateTeacherProfileDto): Promise<TeacherResponseDto> {
    const teacher = await this.teacherRepository.findByUserId(userId);

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found for current user');
    }

    return this.updateProfile(teacher.id, dto);
  }

  private async ensureTeacherExists(id: string): Promise<TeacherDocument> {
    const teacher = await this.teacherRepository.findById(id);

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    return teacher;
  }

  private async ensureTeacherUser(userId: string): Promise<void> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException('Assigned user not found');
    }

    if (user.role !== UserRole.TEACHER) {
      throw new BadRequestException('Assigned user must have TEACHER role');
    }
  }

  private async ensureTeacherNotExistsForUser(userId: string): Promise<void> {
    const existing = await this.teacherRepository.findByUserId(userId);

    if (existing) {
      throw new ConflictException('Teacher profile already exists for this user');
    }
  }

  private async ensureEmployeeIdUnique(
    employeeId: string,
    currentTeacherId?: string,
  ): Promise<void> {
    const existing = await this.teacherRepository.findByEmployeeId(employeeId);

    if (existing && existing.id !== currentTeacherId) {
      throw new ConflictException('Employee ID already exists');
    }
  }

  private async findMatchingTeacherUserIds(search: string): Promise<string[]> {
    const regex = new RegExp(search, 'i');
    const users = await this.userModel
      .find({
        role: UserRole.TEACHER,
        $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
      })
      .select('_id')
      .exec();

    return users.map((user) => String(user._id));
  }

  private async validateSubjectIds(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const uniqueIds = [...new Set(ids)];
    const count = await this.subjectModel
      .countDocuments({
        _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
      })
      .exec();

    if (count !== uniqueIds.length) {
      throw new BadRequestException('One or more subject IDs are invalid');
    }
  }

  private async validateSectionIds(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const uniqueIds = [...new Set(ids)];
    const count = await this.sectionModel
      .countDocuments({
        _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
      })
      .exec();

    if (count !== uniqueIds.length) {
      throw new BadRequestException('One or more section IDs are invalid');
    }
  }

  private async validateClassIds(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const uniqueIds = [...new Set(ids)];
    const count = await this.gradeModel
      .countDocuments({
        _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
      })
      .exec();

    if (count !== uniqueIds.length) {
      throw new BadRequestException('One or more class IDs are invalid');
    }
  }

  private mapTeacherStatusToUserStatus(status: TeacherStatus): UserStatus {
    switch (status) {
      case TeacherStatus.INACTIVE:
        return UserStatus.INACTIVE;
      case TeacherStatus.SUSPENDED:
        return UserStatus.SUSPENDED;
      default:
        return UserStatus.ACTIVE;
    }
  }

  private async syncLinkedUserStatus(userId: string, status: TeacherStatus): Promise<void> {
    const userStatus = this.mapTeacherStatusToUserStatus(status);

    await this.userModel
      .findByIdAndUpdate(userId, {
        status: userStatus,
        isActive: userStatus === UserStatus.ACTIVE,
      })
      .exec();
  }

  private async toResponse(teacher: TeacherDocument): Promise<TeacherResponseDto> {
    const [user, subjects, sections, classes] = await Promise.all([
      this.userModel.findById(teacher.userId).exec(),
      teacher.subjectIds.length > 0
        ? this.subjectModel
            .find({ _id: { $in: teacher.subjectIds } })
            .select('name code status')
            .exec()
        : Promise.resolve([]),
      teacher.sectionIds.length > 0
        ? this.sectionModel
            .find({ _id: { $in: teacher.sectionIds } })
            .select('name gradeId status')
            .exec()
        : Promise.resolve([]),
      teacher.classIds.length > 0
        ? this.gradeModel
            .find({ _id: { $in: teacher.classIds } })
            .select('name level status')
            .exec()
        : Promise.resolve([]),
    ]);

    if (!user) {
      throw new NotFoundException('Teacher user profile not found');
    }

    const withTimestamps = teacher as TeacherDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: teacher.id,
      userId: String(teacher.userId),
      employeeId: teacher.employeeId,
      qualification: teacher.qualification,
      specialization: teacher.specialization,
      bio: teacher.bio,
      subjectIds: teacher.subjectIds.map((id) => String(id)),
      sectionIds: teacher.sectionIds.map((id) => String(id)),
      classIds: teacher.classIds.map((id) => String(id)),
      subjects: subjects.map((subject) => ({
        id: subject.id,
        name: subject.name,
        code: subject.code,
        status: subject.status,
      })),
      sections: sections.map((section) => ({
        id: section.id,
        name: section.name,
        gradeId: String(section.gradeId),
        status: section.status,
      })),
      classes: classes.map((grade) => ({
        id: grade.id,
        name: grade.name,
        level: grade.level,
        status: grade.status,
      })),
      status: teacher.status,
      isActive: teacher.isActive,
      profile: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        status: user.status,
      },
      createdAt: withTimestamps.createdAt
        ? new Date(withTimestamps.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: withTimestamps.updatedAt
        ? new Date(withTimestamps.updatedAt).toISOString()
        : new Date().toISOString(),
    };
  }
}
