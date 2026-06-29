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
import { Student, StudentDocument } from '../student-management/schemas/student.schema';
import { UserStatus } from '../users/enums/user-status.enum';
import { UsersService } from '../users/users.service';
import { PARENT_REPOSITORY } from './constants/parent-management.constants';
import { AssignStudentsDto } from './dto/assign-students.dto';
import { CreateParentDto, CreateParentWithUserDto } from './dto/create-parent.dto';
import { PaginatedParentsResponseDto } from './dto/paginated-parents-response.dto';
import { ParentQueryDto } from './dto/parent-query.dto';
import { ParentResponseDto } from './dto/parent-response.dto';
import { UpdateParentDto } from './dto/update-parent.dto';
import { EmergencyContactInput } from './interfaces/parent-filter.interface';
import { ParentRepositoryPort } from './interfaces/parent.repository.interface';
import { ParentStatus } from './enums/parent-status.enum';
import { ParentDocument } from './schemas/parent.schema';

@Injectable()
export class ParentManagementService {
  constructor(
    @Inject(PARENT_REPOSITORY)
    private readonly parentRepository: ParentRepositoryPort,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Student.name)
    private readonly studentModel: Model<StudentDocument>,
    private readonly usersService: UsersService,
  ) {}

  async createParent(dto: CreateParentDto): Promise<ParentResponseDto> {
    await this.ensureParentUser(dto.userId);
    await this.ensureParentNotExistsForUser(dto.userId);
    await this.validateStudentIds(dto.studentIds ?? []);

    const parent = await this.parentRepository.create({
      userId: dto.userId,
      occupation: dto.occupation,
      address: dto.address,
      emergencyContacts: this.normalizeEmergencyContacts(dto.emergencyContacts),
      studentIds: dto.studentIds,
      status: dto.status,
    });

    if (dto.studentIds && dto.studentIds.length > 0) {
      await this.syncStudentParentIds(String(parent.id), [], dto.studentIds);
    }

    return this.toResponse(parent);
  }

  async createParentWithUser(dto: CreateParentWithUserDto): Promise<ParentResponseDto> {
    await this.validateStudentIds(dto.studentIds ?? []);

    const user = await this.usersService.create({
      firstName: dto.user.firstName,
      lastName: dto.user.lastName,
      email: dto.user.email,
      password: dto.user.password,
      phone: dto.user.phone,
      role: UserRole.PARENT,
      status: this.mapParentStatusToUserStatus(dto.status ?? ParentStatus.ACTIVE),
    });

    const parent = await this.parentRepository.create({
      userId: user.id,
      occupation: dto.occupation,
      address: dto.address,
      emergencyContacts: this.normalizeEmergencyContacts(dto.emergencyContacts),
      studentIds: dto.studentIds,
      status: dto.status,
    });

    if (dto.studentIds && dto.studentIds.length > 0) {
      await this.syncStudentParentIds(String(parent.id), [], dto.studentIds);
    }

    return this.toResponse(parent);
  }

  async listParents(query: ParentQueryDto): Promise<PaginatedParentsResponseDto> {
    const userIds = query.search ? await this.findMatchingParentUserIds(query.search) : undefined;

    const filter = {
      search: query.search,
      status: query.status,
      studentId: query.studentId,
      userIds,
    };

    const [items, totalItems] = await Promise.all([
      this.parentRepository.findMany(filter, {
        page: query.page,
        limit: query.limit,
      }),
      this.parentRepository.count(filter),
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

  async getParentById(id: string): Promise<ParentResponseDto> {
    const parent = await this.parentRepository.findById(id);

    if (!parent) {
      throw new NotFoundException('Parent not found');
    }

    return this.toResponse(parent);
  }

  async updateParent(id: string, dto: UpdateParentDto): Promise<ParentResponseDto> {
    const existing = await this.parentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Parent not found');
    }

    const user = await this.userModel.findById(existing.userId).exec();

    const updated = await this.parentRepository.updateById(id, {
      occupation: dto.occupation,
      address: dto.address,
      emergencyContacts: dto.emergencyContacts
        ? this.normalizeEmergencyContacts(dto.emergencyContacts)
        : undefined,
      status: dto.status,
    });

    if (!updated) {
      throw new NotFoundException('Parent not found');
    }

    if (dto.email !== undefined || dto.phone !== undefined) {
      if (dto.email && dto.email !== user?.email) {
        const existingEmailUser = await this.userModel.findOne({ email: dto.email }).exec();

        if (existingEmailUser && String(existingEmailUser._id) !== String(existing.userId)) {
          throw new ConflictException('Email already exists');
        }
      }

      await this.userModel
        .findByIdAndUpdate(existing.userId, {
          ...(dto.email !== undefined ? { email: dto.email } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        })
        .exec();
    }

    if (dto.status) {
      await this.syncLinkedUserStatus(String(existing.userId), dto.status);
    }

    return this.toResponse(updated);
  }

  async deleteParent(id: string): Promise<{ message: string }> {
    const existing = await this.parentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Parent not found');
    }

    const studentIds = existing.studentIds.map((studentId) => String(studentId));
    await this.syncStudentParentIds(String(existing.id), studentIds, []);
    await this.parentRepository.deleteById(id);
    await this.userModel
      .findByIdAndUpdate(existing.userId, {
        status: UserStatus.INACTIVE,
        isActive: false,
      })
      .exec();

    return { message: 'Parent deleted successfully' };
  }

  async assignStudents(id: string, dto: AssignStudentsDto): Promise<ParentResponseDto> {
    const parent = await this.ensureParentExists(id);
    await this.validateStudentIds(dto.studentIds);

    const previousStudentIds = parent.studentIds.map((studentId) => String(studentId));
    const updated = await this.parentRepository.updateById(parent.id, {
      studentIds: dto.studentIds,
    });

    if (!updated) {
      throw new NotFoundException('Parent not found');
    }

    await this.syncStudentParentIds(String(parent.id), previousStudentIds, dto.studentIds);

    return this.toResponse(updated);
  }

  async updateStatus(id: string, status: ParentStatus): Promise<ParentResponseDto> {
    const parent = await this.ensureParentExists(id);

    const updated = await this.parentRepository.updateById(parent.id, {
      status,
    });

    if (!updated) {
      throw new NotFoundException('Parent not found');
    }

    await this.syncLinkedUserStatus(String(parent.userId), status);

    return this.toResponse(updated);
  }

  async getMyProfile(userId: string): Promise<ParentResponseDto> {
    const parent = await this.parentRepository.findByUserId(userId);

    if (!parent) {
      throw new NotFoundException('Parent profile not found for current user');
    }

    return this.toResponse(parent);
  }

  async validateParentIds(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const uniqueIds = [...new Set(ids)];
    const parents = await this.parentRepository.findByIds(uniqueIds);

    if (parents.length !== uniqueIds.length) {
      throw new BadRequestException('One or more parent IDs are invalid');
    }
  }

  async findByIds(ids: string[]): Promise<ParentDocument[]> {
    return this.parentRepository.findByIds(ids);
  }

  async buildResponses(parents: ParentDocument[]): Promise<ParentResponseDto[]> {
    return Promise.all(parents.map((parent) => this.toResponse(parent)));
  }

  async syncParentStudentLinks(
    studentId: string,
    nextParentIds: string[],
    previousParentIds: string[] = [],
  ): Promise<void> {
    const normalizedNextParentIds = [...new Set(nextParentIds)];
    const addedParentIds = normalizedNextParentIds.filter((id) => !previousParentIds.includes(id));
    const removedParentIds = previousParentIds.filter(
      (id) => !normalizedNextParentIds.includes(id),
    );

    for (const parentId of addedParentIds) {
      await this.parentRepository.updateById(parentId, {
        studentIds: await this.getStudentIdsWithAdded(parentId, studentId),
      });
    }

    for (const parentId of removedParentIds) {
      await this.parentRepository.updateById(parentId, {
        studentIds: await this.getStudentIdsWithRemoved(parentId, studentId),
      });
    }
  }

  private async getStudentIdsWithAdded(parentId: string, studentId: string): Promise<string[]> {
    const parent = await this.parentRepository.findById(parentId);

    if (!parent) {
      return [];
    }

    const currentIds = parent.studentIds.map((id) => String(id));

    if (currentIds.includes(studentId)) {
      return currentIds;
    }

    return [...currentIds, studentId];
  }

  private async getStudentIdsWithRemoved(parentId: string, studentId: string): Promise<string[]> {
    const parent = await this.parentRepository.findById(parentId);

    if (!parent) {
      return [];
    }

    return parent.studentIds.map((id) => String(id)).filter((id) => id !== studentId);
  }

  private async ensureParentExists(id: string): Promise<ParentDocument> {
    const parent = await this.parentRepository.findById(id);

    if (!parent) {
      throw new NotFoundException('Parent not found');
    }

    return parent;
  }

  private async ensureParentUser(userId: string): Promise<void> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException('Assigned user not found');
    }

    if (user.role !== UserRole.PARENT) {
      throw new BadRequestException('Assigned user must have PARENT role');
    }
  }

  private async ensureParentNotExistsForUser(userId: string): Promise<void> {
    const existing = await this.parentRepository.findByUserId(userId);

    if (existing) {
      throw new ConflictException('Parent profile already exists for this user');
    }
  }

  private async validateStudentIds(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const uniqueIds = [...new Set(ids)];
    const count = await this.studentModel
      .countDocuments({
        _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
      })
      .exec();

    if (count !== uniqueIds.length) {
      throw new BadRequestException('One or more student IDs are invalid');
    }
  }

  private async syncStudentParentIds(
    parentId: string,
    previousStudentIds: string[],
    nextStudentIds: string[],
  ): Promise<void> {
    const addedStudentIds = nextStudentIds.filter((id) => !previousStudentIds.includes(id));
    const removedStudentIds = previousStudentIds.filter((id) => !nextStudentIds.includes(id));

    for (const studentId of addedStudentIds) {
      await this.studentModel
        .findByIdAndUpdate(studentId, {
          $addToSet: { parentIds: new Types.ObjectId(parentId) },
        })
        .exec();
    }

    for (const studentId of removedStudentIds) {
      await this.studentModel
        .findByIdAndUpdate(studentId, {
          $pull: { parentIds: new Types.ObjectId(parentId) },
        })
        .exec();
    }
  }

  private async findMatchingParentUserIds(search: string): Promise<string[]> {
    const regex = new RegExp(search, 'i');
    const users = await this.userModel
      .find({
        role: UserRole.PARENT,
        $or: [{ firstName: regex }, { lastName: regex }, { email: regex }, { phone: regex }],
      })
      .select('_id')
      .exec();

    return users.map((user) => String(user._id));
  }

  private normalizeEmergencyContacts(
    contacts: EmergencyContactInput[] | undefined,
  ): EmergencyContactInput[] {
    return (contacts ?? []).map((contact) => ({
      name: contact.name,
      phone: contact.phone,
      email: contact.email ?? null,
      relationship: contact.relationship,
    }));
  }

  private mapParentStatusToUserStatus(status: ParentStatus): UserStatus {
    return status === ParentStatus.INACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;
  }

  private async syncLinkedUserStatus(userId: string, status: ParentStatus): Promise<void> {
    const userStatus = this.mapParentStatusToUserStatus(status);

    await this.userModel
      .findByIdAndUpdate(userId, {
        status: userStatus,
        isActive: userStatus === UserStatus.ACTIVE,
      })
      .exec();
  }

  private async toResponse(parent: ParentDocument): Promise<ParentResponseDto> {
    const [user, students] = await Promise.all([
      this.userModel.findById(parent.userId).exec(),
      parent.studentIds.length > 0
        ? this.studentModel.find({ _id: { $in: parent.studentIds } }).exec()
        : Promise.resolve([]),
    ]);

    if (!user) {
      throw new NotFoundException('Parent user profile not found');
    }

    const studentUsers = await this.userModel
      .find({ _id: { $in: students.map((student) => student.userId) } })
      .select('firstName lastName')
      .exec();

    const userById = new Map(
      studentUsers.map((studentUser) => [String(studentUser._id), studentUser]),
    );

    const withTimestamps = parent as ParentDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: parent.id,
      userId: String(parent.userId),
      occupation: parent.occupation,
      address: parent.address,
      emergencyContacts: parent.emergencyContacts.map((contact) => ({
        name: contact.name,
        phone: contact.phone,
        email: contact.email ?? undefined,
        relationship: contact.relationship,
      })),
      studentIds: parent.studentIds.map((id) => String(id)),
      students: students.map((student) => {
        const studentUser = userById.get(String(student.userId));

        return {
          id: student.id,
          admissionNumber: student.admissionNumber,
          firstName: studentUser?.firstName ?? '',
          lastName: studentUser?.lastName ?? '',
          gradeId: student.gradeId ? String(student.gradeId) : null,
          sectionId: student.sectionId ? String(student.sectionId) : null,
          status: student.status,
        };
      }),
      status: parent.status,
      isActive: parent.isActive,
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
