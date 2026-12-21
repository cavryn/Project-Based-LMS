import { Entity, Property, Enum, ManyToOne, Unique, Index } from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Course } from '../../courses/entities/course.entity.js';
import { ClassRoom } from '../../courses/entities/class-room.entity.js';

export enum ProjectStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export interface ProjectConfig {
  rubric?: Record<string, unknown>[];
  peerAssessment?: Record<string, unknown>;
  assessmentProject?: Record<string, unknown>[]; // Daftar tugas / arahan project mahasiswa
  variables?: Record<string, unknown>;
}

@Entity({ tableName: 'projects' })
export class Project extends CustomBaseEntity {
  @ManyToOne(() => Course)
  @Index()
  course!: Course;

  @ManyToOne(() => ClassRoom, { nullable: true, deleteRule: 'set null' })
  classRoom?: ClassRoom | null;

  @ManyToOne(() => User)
  @Index()
  lecturer!: User;

  @Property({ length: 255 })
  title!: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ length: 16 })
  @Unique()
  @Index()
  inviteCode!: string; // Kode/token untuk link undangan project ke mahasiswa

  @Property({ type: 'jsonb', default: '{}' })
  config: ProjectConfig = {};

  @Enum(() => ProjectStatus)
  status: ProjectStatus = ProjectStatus.ACTIVE;
}
