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
import { AssignStudentsDto } from './dto/assign-students.dto';
import { CreateParentDto, CreateParentWithUserDto } from './dto/create-parent.dto';
import { PaginatedParentsResponseDto } from './dto/paginated-parents-response.dto';
import { ParentQueryDto } from './dto/parent-query.dto';
import { ParentResponseDto } from './dto/parent-response.dto';
import { UpdateParentDto } from './dto/update-parent.dto';
import { ParentStatus } from './enums/parent-status.enum';
import { ParentManagementService } from './parent-management.service';

@ApiTags('Parent Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parents')
export class ParentManagementController {
  constructor(private readonly service: ParentManagementService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Create parent profile for an existing user' })
  @ApiCreatedResponse({ type: ParentResponseDto })
  create(@Body() dto: CreateParentDto): Promise<ParentResponseDto> {
    return this.service.createParent(dto);
  }

  @Post('with-user')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Create user account and parent profile in one request',
  })
  @ApiCreatedResponse({ type: ParentResponseDto })
  createWithUser(@Body() dto: CreateParentWithUserDto): Promise<ParentResponseDto> {
    return this.service.createParentWithUser(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER)
  @ApiOperation({ summary: 'List parents with search and pagination' })
  @ApiOkResponse({ type: PaginatedParentsResponseDto })
  findAll(@Query() query: ParentQueryDto): Promise<PaginatedParentsResponseDto> {
    return this.service.listParents(query);
  }

  @Get('me/profile')
  @Roles(UserRole.PARENT)
  @ApiOperation({ summary: 'Get current parent profile' })
  @ApiOkResponse({ type: ParentResponseDto })
  getMyProfile(@CurrentUser('sub') userId: string): Promise<ParentResponseDto> {
    return this.service.getMyProfile(userId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.PARENT)
  @ApiOperation({ summary: 'Get parent by id' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: ParentResponseDto })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<ParentResponseDto> {
    return this.service.getParentById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({
    summary: 'Update parent profile, contact info, and emergency contacts',
  })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: ParentResponseDto })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateParentDto,
  ): Promise<ParentResponseDto> {
    return this.service.updateParent(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Delete parent profile' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({
    schema: { example: { message: 'Parent deleted successfully' } },
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<{ message: string }> {
    return this.service.deleteParent(id);
  }

  @Patch(':id/students')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Link multiple students to parent' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: ParentResponseDto })
  assignStudents(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignStudentsDto,
  ): Promise<ParentResponseDto> {
    return this.service.assignStudents(id, dto);
  }

  @Patch(':id/status/:status')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC_OFFICER)
  @ApiOperation({ summary: 'Update parent status' })
  @ApiParam({ name: 'id', example: '665f4cb32fef0f1df5d2b111' })
  @ApiOkResponse({ type: ParentResponseDto })
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('status') status: ParentStatus,
  ): Promise<ParentResponseDto> {
    return this.service.updateStatus(id, status);
  }
}
