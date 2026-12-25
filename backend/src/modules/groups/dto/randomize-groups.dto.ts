export class RandomizeGroupsDto {
  groupCount?: number; // Jumlah kelompok yang diinginkan (dari popup Randomize)
  maxMembers?: number; // Batas maksimal anggota tiap kelompok (dari popup Randomize)
  classRoomId?: string; // Opsional jika project belum ditautkan ke classRoom
}
