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
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { EnrollmentQueryDto } from './dto/enrollment-query.dto';
import { EnrollmentResponseDto } from './dto/enrollment-response.dto';
import { PaginatedEnrollmentsResponseDto } from './dto/paginated-enrollments-response.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { EnrollmentStatus } from './enums/enrollment-status.enum';
import { StudentEnrollmentService } from './student-enrollment.service';

@ApiTags('Student Enrollment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrollments')
export class StudentEnrollmentController {
  constructor(private readonly service: StudentEnrollmentService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Enroll a student in an academic year, grade, and section',
  })
  @ApiCreatedResponse({ type: EnrollmentResponseDto })
  create(@Body() dto: CreateEnrollmentDto): Promise<EnrollmentResponseDto> {
    return this.service.createEnrollment(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER)
  @ApiOperation({ summary: 'List enrollments with filters and pagination' })
  @ApiOkResponse({ type: PaginatedEnrollmentsResponseDto })
  findAll(@Query() query: EnrollmentQueryDto): Promise<PaginatedEnrollmentsResponseDto> {
    return this.service.listEnrollments(query);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.PARENT)
  @ApiOperation({ summary: 'Get enrollment by id' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: EnrollmentResponseDto })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<EnrollmentResponseDto> {
    return this.service.getEnrollmentById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Update enrollment grade, section, status, or notes',
  })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: EnrollmentResponseDto })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateEnrollmentDto,
  ): Promise<EnrollmentResponseDto> {
    return this.service.updateEnrollment(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Delete enrollment record' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({
    schema: { example: { message: 'Enrollment deleted successfully' } },
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<{ message: string }> {
    return this.service.deleteEnrollment(id);
  }

  @Patch(':id/status/:status')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update enrollment status' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: EnrollmentResponseDto })
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('status') status: EnrollmentStatus,
  ): Promise<EnrollmentResponseDto> {
    return this.service.updateStatus(id, status);
  }
}
