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
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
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

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('templates')
  @Roles(UserRole.DOSEN)
  getLecturerProjectTemplates(@Request() req: AuthRequest) {
    return this.projectsService.getLecturerProjectTemplates(req.user.sub);
  }

  @Post()
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createProject(@Request() req: AuthRequest, @Body() dto: CreateProjectDto) {
    return this.projectsService.createProject(req.user.sub, dto);
  }

  @Get()
  @Roles(UserRole.DOSEN)
  getLecturerProjects(@Request() req: AuthRequest) {
    return this.projectsService.getLecturerProjects(req.user.sub);
  }

  @Get(':id')
  @Roles(UserRole.DOSEN)
  getProjectById(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.projectsService.getProjectById(id, req.user.sub);
  }
}
