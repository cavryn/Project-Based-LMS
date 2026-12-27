export class AddGroupDto {
  name?: string; // Opsional: otomatis "Kelompok N" jika tidak diisi
  maxMembers?: number; // Opsional: default mengikuti kuota kelompok lain atau 5
  classRoomId?: string; // Opsional jika project belum ditautkan ke classRoom
}
