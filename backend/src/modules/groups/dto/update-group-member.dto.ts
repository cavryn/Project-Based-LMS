import { GroupMemberRole } from '../entities/group-member.entity.js';

export class UpdateGroupMemberDto {
  jabatan?: GroupMemberRole; // 'ketua' | 'anggota'
  peran?: string;
}
