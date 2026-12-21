import { defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import * as dotenv from 'dotenv';
import { User } from './src/modules/users/entities/user.entity.js';
import { Course } from './src/modules/courses/entities/course.entity.js';
import { ClassRoom } from './src/modules/courses/entities/class-room.entity.js';
import { ClassMember } from './src/modules/courses/entities/class-member.entity.js';
import { Project } from './src/modules/projects/entities/project.entity.js';
import { ProjectTemplate } from './src/modules/projects/entities/project-template.entity.js';

dotenv.config();

export default defineConfig({
  clientUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/pbl_lms',
  entities: [User, Course, ClassRoom, ClassMember, Project, ProjectTemplate],
  entitiesTs: [User, Course, ClassRoom, ClassMember, Project, ProjectTemplate],
  extensions: [Migrator],
  migrations: {
    path: './dist/database/migrations',
    pathTs: './src/database/migrations',
  },
  debug: process.env.NODE_ENV !== 'production',
});
