import {
  Entity,
  Property,
  Enum,
  ManyToOne,
  Unique,
  Index,
  Opt,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { Group } from './group.entity.js';
import { Project } from '../../projects/entities/project.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum GroupMemberRole {
  KETUA = 'ketua',
  ANGGOTA = 'anggota',
}

@Entity({ tableName: 'group_members' })
@Unique({ properties: ['project', 'student'] })
export class GroupMember extends CustomBaseEntity {
  @ManyToOne(() => Group)
  @Index()
  group!: Group;

  @ManyToOne(() => Project)
  @Index()
  project!: Project;

  @ManyToOne(() => User)
  @Index()
  student!: User;

  @Enum(() => GroupMemberRole)
  jabatan: GroupMemberRole = GroupMemberRole.ANGGOTA;

  @Property({ length: 100, nullable: true })
  peran?: string; // Contoh: "Backend", "Frontend", "UI/UX", "QA"

  @Property({ type: 'timestamptz', defaultRaw: 'CURRENT_TIMESTAMP' })
  joinedAt: Date & Opt = new Date();
}
