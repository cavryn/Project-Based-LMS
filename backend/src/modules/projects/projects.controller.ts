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
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { CreateProjectFromTemplateDto } from './dto/create-project-from-template.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { SaveProjectAsTemplateDto } from './dto/save-project-as-template.dto.js';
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

  @Get('templates/:templateId')
  @Roles(UserRole.DOSEN)
  getProjectTemplateById(
    @Param('templateId') templateId: string,
    @Request() req: AuthRequest,
  ) {
    return this.projectsService.getProjectTemplateById(
      templateId,
      req.user.sub,
    );
  }

  @Post('from-template/:templateId')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createProjectFromTemplate(
    @Param('templateId') templateId: string,
    @Request() req: AuthRequest,
    @Body() dto: CreateProjectFromTemplateDto,
  ) {
    return this.projectsService.createProjectFromTemplate(
      templateId,
      req.user.sub,
      dto,
    );
  }

  @Get('enrolled')
  @Roles(UserRole.MAHASISWA)
  getStudentEnrolledProjects(@Request() req: AuthRequest) {
    return this.projectsService.getStudentEnrolledProjects(req.user.sub);
  }

  @Post()
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createProject(@Request() req: AuthRequest, @Body() dto: CreateProjectDto) {
    return this.projectsService.createProject(req.user.sub, dto);
  }

  @Get()
  getProjectsByRole(@Request() req: AuthRequest) {
    return this.projectsService.getProjectsByRole(req.user.sub, req.user.role);
  }

  @Get(':id')
  getProjectById(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.projectsService.getProjectById(
      id,
      req.user.sub,
      req.user.role,
    );
  }

  @Post(':id/save-as-template')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  saveProjectAsTemplate(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto?: SaveProjectAsTemplateDto,
  ) {
    return this.projectsService.saveProjectAsTemplate(id, req.user.sub, dto);
  }

  @Patch(':id')
  @Roles(UserRole.DOSEN)
  updateProject(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projectsService.updateProject(id, req.user.sub, dto);
  }

  @Delete(':id')
  @Roles(UserRole.DOSEN)
  deleteProject(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.projectsService.deleteProject(id, req.user.sub);
  }
}
