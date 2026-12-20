export class EnrollStudentsDto {
  // Daftar NIM (identifier) atau email mahasiswa — mendukung pendaftaran satuan (1 item) maupun massal
  identities!: string[];
}
