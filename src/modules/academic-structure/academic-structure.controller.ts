import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { AcademicStructureService } from './academic-structure.service';
import { CreateAcademicYearDto, UpdateAcademicYearDto } from './dto/academic-year.dto';
import { CreateTermDto, UpdateTermDto } from './dto/term.dto';
import { CreateGradeDto, UpdateGradeDto } from './dto/grade.dto';
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto';
import { CreateSubjectDto, UpdateSubjectDto } from './dto/subject.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';

@ApiTags('Academic Structure')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
@Controller('academic-structure')
export class AcademicStructureController {
  constructor(private readonly service: AcademicStructureService) {}

  @Post('academic-years')
  @ApiOperation({ summary: 'Create academic year' })
  @ApiCreatedResponse({
    schema: {
      example: {
        id: '...',
        name: '2025-2026',
        status: 'ACTIVE',
        createdAt: '...',
        updatedAt: '...',
      },
    },
  })
  createAcademicYear(@Body() dto: CreateAcademicYearDto) {
    return this.service.createAcademicYear(dto);
  }

  @Get('academic-years')
  @ApiOperation({ summary: 'List academic years' })
  findAcademicYears(@Query() query: PaginationQueryDto & { search?: string; status?: string }) {
    return this.service.listAcademicYears(query as never);
  }

  @Patch('academic-years/:id')
  @ApiParam({ name: 'id' })
  updateAcademicYear(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateAcademicYearDto,
  ) {
    return this.service.updateAcademicYear(id, dto);
  }

  @Delete('academic-years/:id')
  @ApiParam({ name: 'id' })
  removeAcademicYear(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.deleteAcademicYear(id);
  }

  @Post('terms')
  createTerm(@Body() dto: CreateTermDto) {
    return this.service.createTerm(dto);
  }

  @Get('terms')
  findTerms(
    @Query()
    query: PaginationQueryDto & {
      search?: string;
      status?: string;
      academicYearId?: string;
    },
  ) {
    return this.service.listTerms(query as never);
  }

  @Patch('terms/:id')
  updateTerm(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateTermDto) {
    return this.service.updateTerm(id, dto);
  }

  @Delete('terms/:id')
  removeTerm(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.deleteTerm(id);
  }

  @Post('grades')
  createGrade(@Body() dto: CreateGradeDto) {
    return this.service.createGrade(dto);
  }

  @Get('grades')
  findGrades(
    @Query()
    query: PaginationQueryDto & {
      search?: string;
      status?: string;
      academicYearId?: string;
    },
  ) {
    return this.service.listGrades(query as never);
  }

  @Patch('grades/:id')
  updateGrade(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateGradeDto) {
    return this.service.updateGrade(id, dto);
  }

  @Delete('grades/:id')
  removeGrade(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.deleteGrade(id);
  }

  @Post('sections')
  createSection(@Body() dto: CreateSectionDto) {
    return this.service.createSection(dto);
  }

  @Get('sections')
  findSections(
    @Query()
    query: PaginationQueryDto & {
      search?: string;
      status?: string;
      academicYearId?: string;
      gradeId?: string;
    },
  ) {
    return this.service.listSections(query as never);
  }

  @Patch('sections/:id')
  updateSection(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateSectionDto) {
    return this.service.updateSection(id, dto);
  }

  @Delete('sections/:id')
  removeSection(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.deleteSection(id);
  }

  @Post('subjects')
  createSubject(@Body() dto: CreateSubjectDto) {
    return this.service.createSubject(dto);
  }

  @Get('subjects')
  findSubjects(
    @Query()
    query: PaginationQueryDto & {
      search?: string;
      status?: string;
      academicYearId?: string;
      gradeId?: string;
      sectionId?: string;
    },
  ) {
    return this.service.listSubjects(query as never);
  }

  @Patch('subjects/:id')
  updateSubject(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateSubjectDto) {
    return this.service.updateSubject(id, dto);
  }

  @Delete('subjects/:id')
  removeSubject(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.deleteSubject(id);
  }
}
