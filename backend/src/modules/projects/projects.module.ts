import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Project } from './entities/project.entity.js';
import { ProjectTemplate } from './entities/project-template.entity.js';
import { Course } from '../courses/entities/course.entity.js';
import { ClassRoom } from '../courses/entities/class-room.entity.js';
import { ClassMember } from '../courses/entities/class-member.entity.js';
import { User } from '../users/entities/user.entity.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      Project,
      ProjectTemplate,
      Course,
      ClassRoom,
      ClassMember,
      User,
    ]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [MikroOrmModule, ProjectsService],
})
export class ProjectsModule {}
