import {
  Entity,
  Property,
  ManyToOne,
  OneToMany,
  Collection,
  Unique,
  Index,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Course } from './course.entity.js';
import { ClassMember } from './class-member.entity.js';

@Entity({ tableName: 'classes' })
export class ClassRoom extends CustomBaseEntity {
  @ManyToOne(() => Course)
  course!: Course;

  @ManyToOne(() => User)
  lecturer!: User; // Dosen pengampu utama

  @Property({ length: 100 })
  name!: string; // Contoh: "IF-A", "Kelas Pagi 2026"

  @Property({ length: 20, nullable: true })
  academicYear?: string; // Contoh: "2026/2027"

  @Property({ length: 20, nullable: true })
  semester?: string; // Contoh: "Ganjil" atau "Genap"

  @Property({ length: 12 })
  @Unique()
  @Index()
  classCode!: string; // Kode unik join kelas (misal: "PBL-7A2B")

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ default: true })
  isActive: boolean = true;

  @OneToMany(() => ClassMember, (member) => member.classRoom)
  members = new Collection<ClassMember>(this);
}
