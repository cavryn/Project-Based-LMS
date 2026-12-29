import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GroupsService } from './groups.service.js';
import { RandomizeGroupsDto } from './dto/randomize-groups.dto.js';
import { CreateGroupSlotsDto } from './dto/create-group-slots.dto.js';
import { SetStudentGroupAccessDto } from './dto/set-student-group-access.dto.js';
import { JoinGroupDto } from './dto/join-group.dto.js';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto.js';
import { AddGroupDto } from './dto/add-group.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import { AssignGroupMemberDto } from './dto/assign-group-member.dto.js';
import { MoveGroupMemberDto } from './dto/move-group-member.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

interface AuthRequest {
  user: {
    sub: string;
    email: string;
    role: UserRole;
  };
}

@Controller('groups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Patch('projects/:projectId/student-access')
  @Roles(UserRole.DOSEN)
  setStudentGroupAccess(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
    @Body() dto: SetStudentGroupAccessDto,
  ) {
    return this.groupsService.setStudentGroupAccess(
      projectId,
      req.user.sub,
      dto,
    );
  }

  @Post('projects/:projectId/slots')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createGroupSlots(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
    @Body() dto: CreateGroupSlotsDto,
  ) {
    return this.groupsService.createGroupSlots(projectId, req.user.sub, dto);
  }

  @Post('projects/:projectId/randomize')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.OK)
  randomizeGroups(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
    @Body() dto: RandomizeGroupsDto,
  ) {
    return this.groupsService.randomizeGroups(projectId, req.user.sub, dto);
  }

  @Post('projects/:projectId')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  addGroup(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
    @Body() dto?: AddGroupDto,
  ) {
    return this.groupsService.addGroup(projectId, req.user.sub, dto);
  }

  @Get('projects/:projectId/unassigned-students')
  @Roles(UserRole.DOSEN)
  getUnassignedStudents(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
  ) {
    return this.groupsService.getUnassignedStudents(projectId, req.user.sub);
  }

  @Get('projects/:projectId')
  getProjectGroups(
    @Param('projectId') projectId: string,
    @Request() req: AuthRequest,
  ) {
    return this.groupsService.getProjectGroups(
      projectId,
      req.user.sub,
      req.user.role,
    );
  }

  @Post(':groupId/members')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  assignMemberManual(
    @Param('groupId') groupId: string,
    @Request() req: AuthRequest,
    @Body() dto: AssignGroupMemberDto,
  ) {
    return this.groupsService.assignMemberManual(groupId, req.user.sub, dto);
  }

  @Post(':groupId/join')
  @Roles(UserRole.MAHASISWA)
  @HttpCode(HttpStatus.OK)
  joinGroupSlot(
    @Param('groupId') groupId: string,
    @Request() req: AuthRequest,
    @Body() dto?: JoinGroupDto,
  ) {
    return this.groupsService.joinGroupSlot(groupId, req.user.sub, dto);
  }

  @Delete(':groupId/leave')
  @Roles(UserRole.MAHASISWA)
  leaveGroup(@Param('groupId') groupId: string, @Request() req: AuthRequest) {
    return this.groupsService.leaveGroup(groupId, req.user.sub);
  }

  @Patch('members/:membershipId/move')
  @Roles(UserRole.DOSEN)
  moveMemberManual(
    @Param('membershipId') membershipId: string,
    @Request() req: AuthRequest,
    @Body() dto: MoveGroupMemberDto,
  ) {
    return this.groupsService.moveMemberManual(membershipId, req.user.sub, dto);
  }

  @Patch('members/:membershipId')
  updateGroupMember(
    @Param('membershipId') membershipId: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateGroupMemberDto,
  ) {
    return this.groupsService.updateGroupMember(
      membershipId,
      req.user.sub,
      req.user.role,
      dto,
    );
  }

  @Delete('members/:membershipId')
  @Roles(UserRole.DOSEN)
  removeMemberManual(
    @Param('membershipId') membershipId: string,
    @Request() req: AuthRequest,
  ) {
    return this.groupsService.removeMemberManual(membershipId, req.user.sub);
  }

  @Patch(':groupId')
  @Roles(UserRole.DOSEN)
  updateGroup(
    @Param('groupId') groupId: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateGroupDto,
  ) {
    return this.groupsService.updateGroup(groupId, req.user.sub, dto);
  }

  @Delete(':groupId')
  @Roles(UserRole.DOSEN)
  deleteGroup(@Param('groupId') groupId: string, @Request() req: AuthRequest) {
    return this.groupsService.deleteGroup(groupId, req.user.sub);
  }
}
