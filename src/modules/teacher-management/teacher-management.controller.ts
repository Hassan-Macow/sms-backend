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
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AssignTeacherRelationsDto } from './dto/assign-relations.dto';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { CreateTeacherWithUserDto } from './dto/create-teacher-with-user.dto';
import { PaginatedTeachersResponseDto } from './dto/paginated-teachers-response.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import { TeacherResponseDto } from './dto/teacher-response.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { UpdateTeacherProfileDto } from './dto/update-teacher-profile.dto';
import { TeacherStatus } from './enums/teacher-status.enum';
import { TeacherManagementService } from './teacher-management.service';

@ApiTags('Teacher Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teachers')
export class TeacherManagementController {
  constructor(private readonly service: TeacherManagementService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Create teacher profile for an existing user' })
  @ApiCreatedResponse({ type: TeacherResponseDto })
  create(@Body() dto: CreateTeacherDto): Promise<TeacherResponseDto> {
    return this.service.createTeacher(dto);
  }

  @Post('with-user')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Create user account and teacher profile in one request',
  })
  @ApiCreatedResponse({ type: TeacherResponseDto })
  createWithUser(@Body() dto: CreateTeacherWithUserDto): Promise<TeacherResponseDto> {
    return this.service.createTeacherWithUser(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'List teachers with pagination and filters' })
  @ApiOkResponse({ type: PaginatedTeachersResponseDto })
  findAll(@Query() query: TeacherQueryDto): Promise<PaginatedTeachersResponseDto> {
    return this.service.listTeachers(query);
  }

  @Get('me/profile')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Get current teacher profile' })
  @ApiOkResponse({ type: TeacherResponseDto })
  getMyProfile(@CurrentUser('sub') userId: string): Promise<TeacherResponseDto> {
    return this.service.getMyProfile(userId);
  }

  @Patch('me/profile')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Update current teacher profile' })
  @ApiOkResponse({ type: TeacherResponseDto })
  updateMyProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateTeacherProfileDto,
  ): Promise<TeacherResponseDto> {
    return this.service.updateMyProfile(userId, dto);
  }

  @Get(':id/profile')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get teacher profile by id' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: TeacherResponseDto })
  profile(@Param('id', ParseObjectIdPipe) id: string): Promise<TeacherResponseDto> {
    return this.service.getProfile(id);
  }

  @Patch(':id/profile')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update teacher profile fields' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: TeacherResponseDto })
  updateProfile(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateTeacherProfileDto,
  ): Promise<TeacherResponseDto> {
    return this.service.updateProfile(id, dto);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Get teacher by id' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: TeacherResponseDto })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<TeacherResponseDto> {
    return this.service.getTeacherById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update teacher data' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: TeacherResponseDto })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateTeacherDto,
  ): Promise<TeacherResponseDto> {
    return this.service.updateTeacher(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Delete teacher profile' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({
    schema: { example: { message: 'Teacher deleted successfully' } },
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<{ message: string }> {
    return this.service.deleteTeacher(id);
  }

  @Patch(':id/subjects')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign subjects to teacher' })
  @ApiOkResponse({ type: TeacherResponseDto })
  assignSubjects(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignTeacherRelationsDto,
  ): Promise<TeacherResponseDto> {
    return this.service.assignSubjects(id, dto);
  }

  @Patch(':id/sections')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign sections to teacher' })
  @ApiOkResponse({ type: TeacherResponseDto })
  assignSections(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignTeacherRelationsDto,
  ): Promise<TeacherResponseDto> {
    return this.service.assignSections(id, dto);
  }

  @Patch(':id/classes')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Assign classes (grades) to teacher' })
  @ApiOkResponse({ type: TeacherResponseDto })
  assignClasses(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignTeacherRelationsDto,
  ): Promise<TeacherResponseDto> {
    return this.service.assignClasses(id, dto);
  }

  @Patch(':id/status/:status')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update teacher status' })
  @ApiOkResponse({ type: TeacherResponseDto })
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('status') status: TeacherStatus,
  ): Promise<TeacherResponseDto> {
    return this.service.updateStatus(id, status);
  }
}
