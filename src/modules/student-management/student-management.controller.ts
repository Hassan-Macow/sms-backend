import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { createProfilePhotoMulterOptions } from './config/profile-photo.multer-options';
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
import { StudentManagementService } from './student-management.service';

const profilePhotoInterceptor = FileInterceptor('photo', createProfilePhotoMulterOptions());

@ApiTags('Student Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('students')
export class StudentManagementController {
  constructor(private readonly service: StudentManagementService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Create student profile for an existing user' })
  @ApiCreatedResponse({ type: StudentResponseDto })
  create(@Body() dto: CreateStudentDto): Promise<StudentResponseDto> {
    return this.service.createStudent(dto);
  }

  @Post('with-user')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Create user account and student profile in one request',
  })
  @ApiCreatedResponse({ type: StudentResponseDto })
  createWithUser(@Body() dto: CreateStudentWithUserDto): Promise<StudentResponseDto> {
    return this.service.createStudentWithUser(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER)
  @ApiOperation({
    summary: 'List students with search, pagination, and filters',
  })
  @ApiOkResponse({ type: PaginatedStudentsResponseDto })
  findAll(@Query() query: StudentQueryDto): Promise<PaginatedStudentsResponseDto> {
    return this.service.listStudents(query);
  }

  @Get('me/profile')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get current student profile' })
  @ApiOkResponse({ type: StudentResponseDto })
  getMyProfile(@CurrentUser('sub') userId: string): Promise<StudentResponseDto> {
    return this.service.getMyProfile(userId);
  }

  @Post('me/profile-photo')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Upload current student profile photo' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        photo: { type: 'string', format: 'binary' },
      },
      required: ['photo'],
    },
  })
  @ApiOkResponse({ type: StudentResponseDto })
  @UseInterceptors(profilePhotoInterceptor)
  uploadMyProfilePhoto(
    @CurrentUser('sub') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<StudentResponseDto> {
    return this.service.uploadMyProfilePhoto(userId, file);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get student by id' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: StudentResponseDto })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<StudentResponseDto> {
    return this.service.getStudentById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update student data' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: StudentResponseDto })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    return this.service.updateStudent(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Delete student profile' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({
    schema: { example: { message: 'Student deleted successfully' } },
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<{ message: string }> {
    return this.service.deleteStudent(id);
  }

  @Patch(':id/parents')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign parents to student' })
  @ApiOkResponse({ type: StudentResponseDto })
  assignParents(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignParentsDto,
  ): Promise<StudentResponseDto> {
    return this.service.assignParents(id, dto);
  }

  @Patch(':id/grade')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign grade to student' })
  @ApiOkResponse({ type: StudentResponseDto })
  assignGrade(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignGradeDto,
  ): Promise<StudentResponseDto> {
    return this.service.assignGrade(id, dto);
  }

  @Patch(':id/section')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign section to student' })
  @ApiOkResponse({ type: StudentResponseDto })
  assignSection(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignSectionDto,
  ): Promise<StudentResponseDto> {
    return this.service.assignSection(id, dto);
  }

  @Patch(':id/status/:status')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update student status' })
  @ApiOkResponse({ type: StudentResponseDto })
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('status') status: StudentStatus,
  ): Promise<StudentResponseDto> {
    return this.service.updateStatus(id, status);
  }

  @Post(':id/profile-photo')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Upload student profile photo' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        photo: { type: 'string', format: 'binary' },
      },
      required: ['photo'],
    },
  })
  @ApiOkResponse({ type: StudentResponseDto })
  @UseInterceptors(profilePhotoInterceptor)
  uploadProfilePhoto(
    @Param('id', ParseObjectIdPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<StudentResponseDto> {
    return this.service.uploadProfilePhoto(id, file);
  }
}
