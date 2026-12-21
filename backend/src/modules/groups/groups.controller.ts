import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GroupsService } from './groups.service.js';
import { RandomizeGroupsDto } from './dto/randomize-groups.dto.js';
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
}
