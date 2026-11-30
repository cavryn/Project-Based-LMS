import {
  Entity,
  Property,
  Enum,
  OneToMany,
  Collection,
  Unique,
  Index,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { Course } from '../../courses/entities/course.entity.js';
import { ClassRoom } from '../../courses/entities/class-room.entity.js';
import { ClassMember } from '../../courses/entities/class-member.entity.js';

export enum UserRole {
  DOSEN = 'dosen',
  MAHASISWA = 'mahasiswa',
}

@Entity({ tableName: 'users' })
export class User extends CustomBaseEntity {
  @Property({ length: 255 })
  name!: string;

  @Property({ length: 255 })
  @Unique()
  email!: string;

  @Property({ length: 255, hidden: true })
  password!: string;

  @Enum(() => UserRole)
  role!: UserRole;

  @Property({ length: 50 })
  @Index()
  identifier!: string; // NIM untuk mahasiswa, NIDN/NUPTK/NIP untuk dosen

  @Property({ length: 255, nullable: true })
  institution?: string; // Nama Universitas / Institusi

  @Property({ length: 255, nullable: true })
  studyProgram?: string; // Program Studi / Jurusan

  @Property({ length: 30, nullable: true })
  phone?: string;

  @Property({ length: 255, nullable: true })
  foto?: string; // Berkas/path foto profil yang diunggah oleh user

  @Property({ default: true })
  isActive: boolean = true;

  @OneToMany(() => Course, (course) => course.creator)
  createdCourses = new Collection<Course>(this);

  @OneToMany(() => ClassRoom, (classRoom) => classRoom.lecturer)
  taughtClasses = new Collection<ClassRoom>(this);

  @OneToMany(() => ClassMember, (membership) => membership.student)
  classMemberships = new Collection<ClassMember>(this);
}
