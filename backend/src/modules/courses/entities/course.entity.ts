import {
  Entity,
  Property,
  ManyToOne,
  OneToMany,
  Collection,
  Index,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { ClassRoom } from './class-room.entity.js';

@Entity({ tableName: 'courses' })
export class Course extends CustomBaseEntity {
  @Property({ length: 50 })
  @Index()
  code!: string; // Contoh: IF13PP13

  @Property({ length: 255 })
  name!: string; // Contoh: Proyek Perangkat Lunak

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'smallint', default: 3 })
  sks: number = 3;

  @ManyToOne(() => User)
  creator!: User; // Dosen pembuat master mata kuliah

  @OneToMany(() => ClassRoom, (classRoom) => classRoom.course)
  classes = new Collection<ClassRoom>(this);
}
