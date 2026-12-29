import { GroupMemberRole } from '../entities/group-member.entity.js';

export class AssignGroupMemberDto {
  studentId!: string; // UUID mahasiswa peserta kelas
  jabatan?: GroupMemberRole; // Opsional: 'ketua' | 'anggota'
  peran?: string; // Opsional: peran anggota (misal: "Backend", "UI/UX")
}
