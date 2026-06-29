import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AcademicResponseShape, EntityResponseFactory } from './dto/entity-response.factory';
import { PaginatedAcademicResponseDto } from './dto/paginated-academic-response.dto';
import { AcademicYearRepositoryPort } from './repositories/academic-year.repository.interface';
import { GradeRepositoryPort } from './repositories/grade.repository.interface';
import { SectionRepositoryPort } from './repositories/section.repository.interface';
import { SubjectRepositoryPort } from './repositories/subject.repository.interface';
import {
  TERM_REPOSITORY,
  ACADEMIC_YEAR_REPOSITORY,
  GRADE_REPOSITORY,
  SECTION_REPOSITORY,
  SUBJECT_REPOSITORY,
} from './academic-structure.tokens';
import { CreateAcademicYearDto, UpdateAcademicYearDto } from './dto/academic-year.dto';
import { CreateTermDto, UpdateTermDto } from './dto/term.dto';
import { CreateGradeDto, UpdateGradeDto } from './dto/grade.dto';
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto';
import { CreateSubjectDto, UpdateSubjectDto } from './dto/subject.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { SharedAcademicStatusDto } from './dto/shared-academic-status.dto';
import { TermRepositoryPort } from './repositories/term.repository.interface';
import { AcademicYearDocument } from './schemas/academic-year.schema';
import { TermDocument } from './schemas/term.schema';
import { GradeDocument } from './schemas/grade.schema';
import { SectionDocument } from './schemas/section.schema';
import { SubjectDocument } from './schemas/subject.schema';

@Injectable()
export class AcademicStructureService {
  constructor(
    @Inject(ACADEMIC_YEAR_REPOSITORY)
    private readonly academicYearRepository: AcademicYearRepositoryPort,
    @Inject(TERM_REPOSITORY)
    private readonly termRepository: TermRepositoryPort,
    @Inject(GRADE_REPOSITORY)
    private readonly gradeRepository: GradeRepositoryPort,
    @Inject(SECTION_REPOSITORY)
    private readonly sectionRepository: SectionRepositoryPort,
    @Inject(SUBJECT_REPOSITORY)
    private readonly subjectRepository: SubjectRepositoryPort,
  ) {}

  async createAcademicYear(dto: CreateAcademicYearDto): Promise<AcademicResponseShape> {
    await this.ensureAcademicYearUnique(dto.name);
    this.validateAcademicYearRange(dto.startYear, dto.endYear);

    const academicYear = await this.academicYearRepository.create(dto);
    return EntityResponseFactory.academicYear(academicYear);
  }

  async listAcademicYears(
    query: PaginationQueryDto & SharedAcademicStatusDto & { search?: string },
  ): Promise<PaginatedAcademicResponseDto> {
    return this.paginatedResult<AcademicYearDocument>(
      this.academicYearRepository,
      { page: query.page, limit: query.limit },
      { search: query.search, status: query.status },
      (entity) => EntityResponseFactory.academicYear(entity),
    );
  }

  async updateAcademicYear(id: string, dto: UpdateAcademicYearDto): Promise<AcademicResponseShape> {
    const existing = await this.academicYearRepository.findById(id);
    if (!existing) throw new NotFoundException('Academic year not found');

    if (dto.startYear !== undefined || dto.endYear !== undefined) {
      this.validateAcademicYearRange(
        dto.startYear ?? existing.startYear,
        dto.endYear ?? existing.endYear,
      );
    }

    if (dto.name && dto.name !== existing.name) {
      await this.ensureAcademicYearUnique(dto.name, id);
    }

    const updated = await this.academicYearRepository.updateById(id, dto);
    if (!updated) throw new NotFoundException('Academic year not found');
    return EntityResponseFactory.academicYear(updated);
  }

  async deleteAcademicYear(id: string): Promise<{ message: string }> {
    const existing = await this.academicYearRepository.findById(id);
    if (!existing) throw new NotFoundException('Academic year not found');
    await this.academicYearRepository.deleteById(id);
    return { message: 'Academic year deleted successfully' };
  }

  async createTerm(dto: CreateTermDto): Promise<AcademicResponseShape> {
    await this.ensureAcademicYearExists(dto.academicYearId);
    this.validateTermDates(dto.startDate, dto.endDate);
    const term = await this.termRepository.create({
      ...dto,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
    });
    return EntityResponseFactory.academicYear(term as unknown as AcademicYearDocument);
  }

  async listTerms(
    query: PaginationQueryDto &
      SharedAcademicStatusDto & { search?: string; academicYearId?: string },
  ): Promise<PaginatedAcademicResponseDto> {
    return this.paginatedResult<TermDocument>(
      this.termRepository,
      { page: query.page, limit: query.limit },
      {
        search: query.search,
        status: query.status,
        academicYearId: query.academicYearId,
      },
      (entity) => EntityResponseFactory.academicYear(entity as never),
    );
  }

  async updateTerm(id: string, dto: UpdateTermDto): Promise<AcademicResponseShape> {
    const existing = await this.termRepository.findById(id);
    if (!existing) throw new NotFoundException('Term not found');
    if (dto.academicYearId) await this.ensureAcademicYearExists(dto.academicYearId);
    if (dto.startDate || dto.endDate) {
      this.validateTermDates(
        dto.startDate ?? existing.startDate.toISOString(),
        dto.endDate ?? existing.endDate.toISOString(),
      );
    }
    const updated = await this.termRepository.updateById(id, {
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
    });
    if (!updated) throw new NotFoundException('Term not found');
    return EntityResponseFactory.academicYear(updated as unknown as AcademicYearDocument);
  }

  async deleteTerm(id: string): Promise<{ message: string }> {
    const existing = await this.termRepository.findById(id);
    if (!existing) throw new NotFoundException('Term not found');
    await this.termRepository.deleteById(id);
    return { message: 'Term deleted successfully' };
  }

  async createGrade(dto: CreateGradeDto): Promise<AcademicResponseShape> {
    await this.ensureAcademicYearExists(dto.academicYearId);
    const grade = await this.gradeRepository.create(dto);
    return EntityResponseFactory.grade(grade);
  }

  async listGrades(
    query: PaginationQueryDto &
      SharedAcademicStatusDto & { search?: string; academicYearId?: string },
  ): Promise<PaginatedAcademicResponseDto> {
    return this.paginatedResult<GradeDocument>(
      this.gradeRepository,
      { page: query.page, limit: query.limit },
      {
        search: query.search,
        status: query.status,
        academicYearId: query.academicYearId,
      },
      (entity) => EntityResponseFactory.grade(entity as never),
    );
  }

  async updateGrade(id: string, dto: UpdateGradeDto): Promise<AcademicResponseShape> {
    const existing = await this.gradeRepository.findById(id);
    if (!existing) throw new NotFoundException('Grade not found');
    if (dto.academicYearId) await this.ensureAcademicYearExists(dto.academicYearId);
    const updated = await this.gradeRepository.updateById(id, dto);
    if (!updated) throw new NotFoundException('Grade not found');
    return EntityResponseFactory.grade(updated);
  }

  async deleteGrade(id: string): Promise<{ message: string }> {
    const existing = await this.gradeRepository.findById(id);
    if (!existing) throw new NotFoundException('Grade not found');
    await this.gradeRepository.deleteById(id);
    return { message: 'Grade deleted successfully' };
  }

  async createSection(dto: CreateSectionDto): Promise<AcademicResponseShape> {
    await this.ensureAcademicYearExists(dto.academicYearId);
    await this.ensureGradeExists(dto.gradeId);
    const section = await this.sectionRepository.create(dto);
    return EntityResponseFactory.section(section);
  }

  async listSections(
    query: PaginationQueryDto &
      SharedAcademicStatusDto & {
        search?: string;
        academicYearId?: string;
        gradeId?: string;
      },
  ): Promise<PaginatedAcademicResponseDto> {
    return this.paginatedResult<SectionDocument>(
      this.sectionRepository,
      { page: query.page, limit: query.limit },
      {
        search: query.search,
        status: query.status,
        academicYearId: query.academicYearId,
        gradeId: query.gradeId,
      },
      (entity) => EntityResponseFactory.section(entity as never),
    );
  }

  async updateSection(id: string, dto: UpdateSectionDto): Promise<AcademicResponseShape> {
    const existing = await this.sectionRepository.findById(id);
    if (!existing) throw new NotFoundException('Section not found');
    if (dto.academicYearId) await this.ensureAcademicYearExists(dto.academicYearId);
    if (dto.gradeId) await this.ensureGradeExists(dto.gradeId);
    const updated = await this.sectionRepository.updateById(id, dto);
    if (!updated) throw new NotFoundException('Section not found');
    return EntityResponseFactory.section(updated);
  }

  async deleteSection(id: string): Promise<{ message: string }> {
    const existing = await this.sectionRepository.findById(id);
    if (!existing) throw new NotFoundException('Section not found');
    await this.sectionRepository.deleteById(id);
    return { message: 'Section deleted successfully' };
  }

  async createSubject(dto: CreateSubjectDto): Promise<AcademicResponseShape> {
    await this.ensureAcademicYearExists(dto.academicYearId);
    for (const gradeId of dto.gradeIds) await this.ensureGradeExists(gradeId);
    for (const sectionId of dto.sectionIds) await this.ensureSectionExists(sectionId);
    const subject = await this.subjectRepository.create(dto);
    return EntityResponseFactory.subject(subject);
  }

  async listSubjects(
    query: PaginationQueryDto &
      SharedAcademicStatusDto & {
        search?: string;
        academicYearId?: string;
        gradeId?: string;
        sectionId?: string;
      },
  ): Promise<PaginatedAcademicResponseDto> {
    return this.paginatedResult<SubjectDocument>(
      this.subjectRepository,
      { page: query.page, limit: query.limit },
      {
        search: query.search,
        status: query.status,
        academicYearId: query.academicYearId,
        gradeId: query.gradeId,
        sectionId: query.sectionId,
      },
      (entity) => EntityResponseFactory.subject(entity as never),
    );
  }

  async updateSubject(id: string, dto: UpdateSubjectDto): Promise<AcademicResponseShape> {
    const existing = await this.subjectRepository.findById(id);
    if (!existing) throw new NotFoundException('Subject not found');
    if (dto.academicYearId) await this.ensureAcademicYearExists(dto.academicYearId);
    if (dto.gradeIds) for (const gradeId of dto.gradeIds) await this.ensureGradeExists(gradeId);
    if (dto.sectionIds)
      for (const sectionId of dto.sectionIds) await this.ensureSectionExists(sectionId);
    const updated = await this.subjectRepository.updateById(id, dto);
    if (!updated) throw new NotFoundException('Subject not found');
    return EntityResponseFactory.subject(updated);
  }

  async deleteSubject(id: string): Promise<{ message: string }> {
    const existing = await this.subjectRepository.findById(id);
    if (!existing) throw new NotFoundException('Subject not found');
    await this.subjectRepository.deleteById(id);
    return { message: 'Subject deleted successfully' };
  }

  private async paginatedResult<TDocument extends { id: string }>(
    repository: {
      findMany(
        filter: Record<string, unknown>,
        pagination: { page: number; limit: number },
      ): Promise<TDocument[]>;
      count(filter: Record<string, unknown>): Promise<number>;
    },
    pagination: PaginationQueryDto,
    filter: Record<string, unknown>,
    map: (entity: TDocument) => AcademicResponseShape,
  ): Promise<PaginatedAcademicResponseDto> {
    const [items, totalItems] = await Promise.all([
      repository.findMany(filter, pagination),
      repository.count(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / pagination.limit));
    return {
      items: items.map(map),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
      },
    };
  }

  private validateAcademicYearRange(startYear: number, endYear: number): void {
    if (endYear <= startYear) {
      throw new BadRequestException('Academic year endYear must be greater than startYear');
    }
  }

  private validateTermDates(startDate: string, endDate: string): void {
    if (new Date(endDate).getTime() <= new Date(startDate).getTime()) {
      throw new BadRequestException('Term endDate must be greater than startDate');
    }
  }

  private async ensureAcademicYearUnique(name: string, currentId?: string): Promise<void> {
    const existing = await this.academicYearRepository.findMany(
      { search: name },
      { page: 1, limit: 1 },
    );
    const duplicate = existing.find(
      (item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== currentId,
    );
    if (duplicate) throw new ConflictException('Academic year already exists');
  }

  private async ensureAcademicYearExists(id: string): Promise<void> {
    const academicYear = await this.academicYearRepository.findById(id);
    if (!academicYear) throw new NotFoundException('Academic year not found');
  }

  private async ensureGradeExists(id: string): Promise<void> {
    const grade = await this.gradeRepository.findById(id);
    if (!grade) throw new NotFoundException('Grade not found');
  }

  private async ensureSectionExists(id: string): Promise<void> {
    const section = await this.sectionRepository.findById(id);
    if (!section) throw new NotFoundException('Section not found');
  }
}
