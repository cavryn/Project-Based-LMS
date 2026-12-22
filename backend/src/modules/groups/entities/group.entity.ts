import { Entity, Property, ManyToOne, Unique, Index } from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { Project } from '../../projects/entities/project.entity.js';

@Entity({ tableName: 'groups' })
@Unique({ properties: ['project', 'name'] })
export class Group extends CustomBaseEntity {
  @ManyToOne(() => Project)
  @Index()
  project!: Project;

  @Property({ length: 100 })
  name!: string; // Contoh: "Kelompok 1"

  @Property({ type: 'smallint', default: 5 })
  maxMembers: number = 5;
}
