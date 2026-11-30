import {
  Entity,
  Property,
  Enum,
  Unique,
  Index,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';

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
  identifier!: string; // NIM (mahasiswa) atau NIDN/NUPTK/NIP (dosen)

  @Property({ length: 255, nullable: true })
  institution?: string;

  @Property({ length: 255, nullable: true })
  studyProgram?: string;

  @Property({ length: 30, nullable: true })
  phone?: string;

  @Property({ length: 255, nullable: true })
  foto?: string;

  @Property({ default: true })
  isActive: boolean = true;
}
