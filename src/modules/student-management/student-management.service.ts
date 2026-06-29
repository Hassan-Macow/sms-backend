import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { UserRole } from '../auth/enums/user-role.enum';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { Grade, GradeDocument } from '../academic-structure/schemas/grade.schema';
import { Section, SectionDocument } from '../academic-structure/schemas/section.schema';
import { UserStatus } from '../users/enums/user-status.enum';
import { UsersService } from '../users/users.service';
import { ParentManagementService } from '../parent-management/parent-management.service';
import { STUDENT_REPOSITORY } from './constants/student-management.constants';
import { AssignGradeDto } from './dto/assign-grade.dto';
import { AssignParentsDto } from './dto/assign-parents.dto';
import { AssignSectionDto } from './dto/assign-section.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { CreateStudentWithUserDto } from './dto/create-student-with-user.dto';
import { PaginatedStudentsResponseDto } from './dto/paginated-students-response.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import { StudentResponseDto } from './dto/student-response.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentStatus } from './enums/student-status.enum';
import { StudentRepositoryPort } from './interfaces/student.repository.interface';
import { StudentDocument } from './schemas/student.schema';
import { ProfilePhotoUploadService } from './services/profile-photo-upload.service';

@Injectable()
export class StudentManagementService {
  constructor(
    @Inject(STUDENT_REPOSITORY)
    private readonly studentRepository: StudentRepositoryPort,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Grade.name) private readonly gradeModel: Model<GradeDocument>,
    @InjectModel(Section.name)
    private readonly sectionModel: Model<SectionDocument>,
    private readonly usersService: UsersService,
    private readonly parentManagementService: ParentManagementService,
    private readonly profilePhotoUploadService: ProfilePhotoUploadService,
  ) {}

  async createStudent(dto: CreateStudentDto): Promise<StudentResponseDto> {
    await this.ensureStudentUser(dto.userId);
    await this.ensureAdmissionNumberUnique(dto.admissionNumber);
    await this.ensureStudentNotExistsForUser(dto.userId);

    if (dto.gradeId) {
      await this.validateGradeId(dto.gradeId);
    }

    if (dto.sectionId) {
      await this.validateSectionId(dto.sectionId, dto.gradeId);
    }

    await this.parentManagementService.validateParentIds(dto.parentIds ?? []);

    const student = await this.studentRepository.create({
      userId: dto.userId,
      admissionNumber: dto.admissionNumber,
      dateOfBirth: new Date(dto.dateOfBirth),
      gender: dto.gender,
      gradeId: dto.gradeId ?? null,
      sectionId: dto.sectionId ?? null,
      parentIds: dto.parentIds,
      enrollmentDate: new Date(dto.enrollmentDate),
      address: dto.address,
      emergencyContact: dto.emergencyContact,
      status: dto.status,
    });

    if (dto.parentIds && dto.parentIds.length > 0) {
      await this.parentManagementService.syncParentStudentLinks(student.id, dto.parentIds);
    }

    return this.toResponse(student);
  }

  async createStudentWithUser(dto: CreateStudentWithUserDto): Promise<StudentResponseDto> {
    await this.ensureAdmissionNumberUnique(dto.admissionNumber);

    if (dto.gradeId) {
      await this.validateGradeId(dto.gradeId);
    }

    if (dto.sectionId) {
      await this.validateSectionId(dto.sectionId, dto.gradeId);
    }

    await this.parentManagementService.validateParentIds(dto.parentIds ?? []);

    const user = await this.usersService.create({
      firstName: dto.user.firstName,
      lastName: dto.user.lastName,
      email: dto.user.email,
      password: dto.user.password,
      phone: dto.user.phone,
      role: UserRole.STUDENT,
      status: this.mapStudentStatusToUserStatus(dto.status ?? StudentStatus.ACTIVE),
    });

    const student = await this.studentRepository.create({
      userId: user.id,
      admissionNumber: dto.admissionNumber,
      dateOfBirth: new Date(dto.dateOfBirth),
      gender: dto.gender,
      gradeId: dto.gradeId ?? null,
      sectionId: dto.sectionId ?? null,
      parentIds: dto.parentIds,
      enrollmentDate: new Date(dto.enrollmentDate),
      address: dto.address,
      emergencyContact: dto.emergencyContact,
      status: dto.status,
    });

    if (dto.parentIds && dto.parentIds.length > 0) {
      await this.parentManagementService.syncParentStudentLinks(student.id, dto.parentIds);
    }

    return this.toResponse(student);
  }

  async listStudents(query: StudentQueryDto): Promise<PaginatedStudentsResponseDto> {
    const userIds = query.search ? await this.findMatchingStudentUserIds(query.search) : undefined;

    const filter = {
      search: query.search,
      status: query.status,
      gender: query.gender,
      gradeId: query.gradeId,
      sectionId: query.sectionId,
      parentId: query.parentId,
      userIds,
    };

    const [items, totalItems] = await Promise.all([
      this.studentRepository.findMany(filter, {
        page: query.page,
        limit: query.limit,
      }),
      this.studentRepository.count(filter),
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

  async getStudentById(id: string): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findById(id);

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.toResponse(student);
  }

  async updateStudent(id: string, dto: UpdateStudentDto): Promise<StudentResponseDto> {
    const existing = await this.studentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Student not found');
    }

    if (dto.admissionNumber && dto.admissionNumber !== existing.admissionNumber) {
      await this.ensureAdmissionNumberUnique(dto.admissionNumber, id);
    }

    const gradeId = dto.gradeId ?? (existing.gradeId ? String(existing.gradeId) : undefined);

    if (dto.gradeId) {
      await this.validateGradeId(dto.gradeId);
    }

    if (dto.sectionId) {
      await this.validateSectionId(dto.sectionId, gradeId);
    }

    if (dto.parentIds) {
      await this.parentManagementService.validateParentIds(dto.parentIds);
    }

    const previousParentIds = existing.parentIds.map((parentId) => String(parentId));

    const updated = await this.studentRepository.updateById(id, {
      admissionNumber: dto.admissionNumber,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
      gender: dto.gender,
      gradeId: dto.gradeId,
      sectionId: dto.sectionId,
      parentIds: dto.parentIds,
      enrollmentDate: dto.enrollmentDate ? new Date(dto.enrollmentDate) : undefined,
      address: dto.address,
      emergencyContact: dto.emergencyContact,
      status: dto.status,
    });

    if (!updated) {
      throw new NotFoundException('Student not found');
    }

    if (dto.status) {
      await this.syncLinkedUserStatus(String(existing.userId), dto.status);
    }

    if (dto.parentIds) {
      await this.parentManagementService.syncParentStudentLinks(
        id,
        dto.parentIds,
        previousParentIds,
      );
    }

    return this.toResponse(updated);
  }

  async deleteStudent(id: string): Promise<{ message: string }> {
    const existing = await this.studentRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Student not found');
    }

    const user = await this.userModel.findById(existing.userId).exec();
    this.profilePhotoUploadService.deleteStoredFile(user?.profilePicture);

    await this.studentRepository.deleteById(id);
    await this.userModel
      .findByIdAndUpdate(existing.userId, {
        status: UserStatus.INACTIVE,
        isActive: false,
      })
      .exec();

    return { message: 'Student deleted successfully' };
  }

  async assignParents(id: string, dto: AssignParentsDto): Promise<StudentResponseDto> {
    const student = await this.ensureStudentExists(id);
    await this.parentManagementService.validateParentIds(dto.parentIds);

    const previousParentIds = student.parentIds.map((parentId) => String(parentId));

    const updated = await this.studentRepository.updateById(student.id, {
      parentIds: dto.parentIds,
    });

    if (!updated) {
      throw new NotFoundException('Student not found');
    }

    await this.parentManagementService.syncParentStudentLinks(
      student.id,
      dto.parentIds,
      previousParentIds,
    );

    return this.toResponse(updated);
  }

  async assignGrade(id: string, dto: AssignGradeDto): Promise<StudentResponseDto> {
    const student = await this.ensureStudentExists(id);
    await this.validateGradeId(dto.gradeId);

    let sectionId: string | null | undefined;

    if (student.sectionId) {
      const section = await this.sectionModel.findById(student.sectionId).exec();

      if (section && String(section.gradeId) !== dto.gradeId) {
        sectionId = null;
      }
    }

    const updated = await this.studentRepository.updateById(student.id, {
      gradeId: dto.gradeId,
      ...(sectionId === null ? { sectionId: null } : {}),
    });

    if (!updated) {
      throw new NotFoundException('Student not found');
    }

    return this.toResponse(updated);
  }

  async assignSection(id: string, dto: AssignSectionDto): Promise<StudentResponseDto> {
    const student = await this.ensureStudentExists(id);
    const gradeId = student.gradeId ? String(student.gradeId) : undefined;

    await this.validateSectionId(dto.sectionId, gradeId);

    const updated = await this.studentRepository.updateById(student.id, {
      sectionId: dto.sectionId,
      ...(gradeId ? {} : { gradeId: await this.resolveGradeIdFromSection(dto.sectionId) }),
    });

    if (!updated) {
      throw new NotFoundException('Student not found');
    }

    return this.toResponse(updated);
  }

  async updateStatus(id: string, status: StudentStatus): Promise<StudentResponseDto> {
    const student = await this.ensureStudentExists(id);

    const updated = await this.studentRepository.updateById(student.id, {
      status,
    });

    if (!updated) {
      throw new NotFoundException('Student not found');
    }

    await this.syncLinkedUserStatus(String(student.userId), status);

    return this.toResponse(updated);
  }

  async getMyProfile(userId: string): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findByUserId(userId);

    if (!student) {
      throw new NotFoundException('Student profile not found for current user');
    }

    return this.toResponse(student);
  }

  async uploadProfilePhoto(
    id: string,
    file: Express.Multer.File | undefined,
  ): Promise<StudentResponseDto> {
    const student = await this.ensureStudentExists(id);
    const validatedFile = this.profilePhotoUploadService.validateUploadedFile(file);

    const user = await this.userModel.findById(student.userId).exec();

    if (!user) {
      throw new NotFoundException('Student user profile not found');
    }

    const publicUrl = this.profilePhotoUploadService.buildPublicUrl(validatedFile.filename);

    await this.userModel.findByIdAndUpdate(student.userId, { profilePicture: publicUrl }).exec();

    this.profilePhotoUploadService.deleteStoredFile(user.profilePicture);

    return this.toResponse(student);
  }

  async uploadMyProfilePhoto(
    userId: string,
    file: Express.Multer.File | undefined,
  ): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findByUserId(userId);

    if (!student) {
      throw new NotFoundException('Student profile not found for current user');
    }

    return this.uploadProfilePhoto(student.id, file);
  }

  private async ensureStudentExists(id: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(id);

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return student;
  }

  private async ensureStudentUser(userId: string): Promise<void> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException('Assigned user not found');
    }

    if (user.role !== UserRole.STUDENT) {
      throw new BadRequestException('Assigned user must have STUDENT role');
    }
  }

  private async ensureStudentNotExistsForUser(userId: string): Promise<void> {
    const existing = await this.studentRepository.findByUserId(userId);

    if (existing) {
      throw new ConflictException('Student profile already exists for this user');
    }
  }

  private async ensureAdmissionNumberUnique(
    admissionNumber: string,
    currentStudentId?: string,
  ): Promise<void> {
    const existing = await this.studentRepository.findByAdmissionNumber(admissionNumber);

    if (existing && existing.id !== currentStudentId) {
      throw new ConflictException('Admission number already exists');
    }
  }

  private async validateGradeId(gradeId: string): Promise<void> {
    const grade = await this.gradeModel.findById(gradeId).exec();

    if (!grade) {
      throw new BadRequestException('Grade ID is invalid');
    }
  }

  private async validateSectionId(sectionId: string, gradeId?: string): Promise<void> {
    const section = await this.sectionModel.findById(sectionId).exec();

    if (!section) {
      throw new BadRequestException('Section ID is invalid');
    }

    if (gradeId && String(section.gradeId) !== gradeId) {
      throw new BadRequestException('Section does not belong to the assigned grade');
    }
  }

  private async resolveGradeIdFromSection(sectionId: string): Promise<string> {
    const section = await this.sectionModel.findById(sectionId).exec();

    if (!section) {
      throw new BadRequestException('Section ID is invalid');
    }

    return String(section.gradeId);
  }

  private async findMatchingStudentUserIds(search: string): Promise<string[]> {
    const regex = new RegExp(search, 'i');
    const users = await this.userModel
      .find({
        role: UserRole.STUDENT,
        $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
      })
      .select('_id')
      .exec();

    return users.map((user) => String(user._id));
  }

  private mapStudentStatusToUserStatus(status: StudentStatus): UserStatus {
    switch (status) {
      case StudentStatus.INACTIVE:
      case StudentStatus.GRADUATED:
      case StudentStatus.TRANSFERRED:
        return UserStatus.INACTIVE;
      case StudentStatus.SUSPENDED:
        return UserStatus.SUSPENDED;
      default:
        return UserStatus.ACTIVE;
    }
  }

  private async syncLinkedUserStatus(userId: string, status: StudentStatus): Promise<void> {
    const userStatus = this.mapStudentStatusToUserStatus(status);

    await this.userModel
      .findByIdAndUpdate(userId, {
        status: userStatus,
        isActive: userStatus === UserStatus.ACTIVE,
      })
      .exec();
  }

  private async toResponse(student: StudentDocument): Promise<StudentResponseDto> {
    const [user, grade, section, parents] = await Promise.all([
      this.userModel.findById(student.userId).exec(),
      student.gradeId
        ? this.gradeModel.findById(student.gradeId).select('name level status').exec()
        : Promise.resolve(null),
      student.sectionId
        ? this.sectionModel.findById(student.sectionId).select('name gradeId status').exec()
        : Promise.resolve(null),
      student.parentIds.length > 0
        ? this.parentManagementService.findByIds(student.parentIds.map((id) => String(id)))
        : Promise.resolve([]),
    ]);

    if (!user) {
      throw new NotFoundException('Student user profile not found');
    }

    const parentResponses = await this.parentManagementService.buildResponses(parents);

    const withTimestamps = student as StudentDocument & {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: student.id,
      userId: String(student.userId),
      admissionNumber: student.admissionNumber,
      dateOfBirth: student.dateOfBirth.toISOString().split('T')[0],
      gender: student.gender,
      gradeId: student.gradeId ? String(student.gradeId) : null,
      sectionId: student.sectionId ? String(student.sectionId) : null,
      parentIds: student.parentIds.map((id) => String(id)),
      parents: parentResponses,
      grade: grade
        ? {
            id: grade.id,
            name: grade.name,
            level: grade.level,
            status: grade.status,
          }
        : null,
      section: section
        ? {
            id: section.id,
            name: section.name,
            gradeId: String(section.gradeId),
            status: section.status,
          }
        : null,
      enrollmentDate: student.enrollmentDate.toISOString().split('T')[0],
      address: student.address,
      emergencyContact: student.emergencyContact,
      status: student.status,
      isActive: student.isActive,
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
