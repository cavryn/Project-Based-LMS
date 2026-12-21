import { Entity, Property, ManyToOne, Index } from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Course } from '../../courses/entities/course.entity.js';
import { Project } from './project.entity.js';
import type { ProjectConfig } from './project.entity.js';

@Entity({ tableName: 'project_templates' })
export class ProjectTemplate extends CustomBaseEntity {
  @ManyToOne(() => User)
  @Index()
  lecturer!: User;

  @ManyToOne(() => Course, { nullable: true, deleteRule: 'set null' })
  course?: Course | null;

  @ManyToOne(() => Project, { nullable: true, deleteRule: 'set null' })
  sourceProject?: Project | null;

  @Property({ length: 150 })
  name!: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'jsonb', default: '{}' })
  config: ProjectConfig = {};
}
