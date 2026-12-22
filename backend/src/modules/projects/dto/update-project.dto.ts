import { ProjectConfig, ProjectStatus } from '../entities/project.entity.js';

export class UpdateProjectDto {
  title?: string;
  description?: string;
  status?: ProjectStatus;
  config?: ProjectConfig;
}
