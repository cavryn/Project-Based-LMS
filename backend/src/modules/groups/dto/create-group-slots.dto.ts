export class CreateGroupSlotsDto {
  groupCount!: number; // Jumlah slot kelompok kosong yang disiapkan dosen
  maxMembers!: number; // Kuota maksimal anggota per kelompok
  classRoomId?: string; // Opsional jika project belum ditautkan ke classRoom
  allowStudentGroupEdit?: boolean; // Opsional: langsung buka/tutup izin akses mahasiswa
}
