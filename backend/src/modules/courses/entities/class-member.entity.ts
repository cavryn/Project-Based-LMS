import {
  Entity,
  Property,
  Enum,
  ManyToOne,
  Unique,
  Opt,
} from '@mikro-orm/core';
import { CustomBaseEntity } from '../../../common/entities/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { ClassRoom } from './class-room.entity.js';

export enum ClassMemberStatus {
  ACTIVE = 'active',
  DROPPED = 'dropped',
}

@Entity({ tableName: 'class_members' })
@Unique({ properties: ['classRoom', 'student'] })
export class ClassMember extends CustomBaseEntity {
  @ManyToOne(() => ClassRoom)
  classRoom!: ClassRoom;

  @ManyToOne(() => User)
  student!: User; // Mahasiswa yang bergabung

  @Enum(() => ClassMemberStatus)
  status: ClassMemberStatus = ClassMemberStatus.ACTIVE;

  @Property({ type: 'timestamptz', defaultRaw: 'CURRENT_TIMESTAMP' })
  joinedAt: Date & Opt = new Date();
}
