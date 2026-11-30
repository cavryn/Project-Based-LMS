import { UserRole } from '../../users/entities/user.entity.js';

export class RegisterDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  identifier: string;   // NIM (mahasiswa) atau NIDN/NUPTK/NIP (dosen)
  institution?: string;
  studyProgram?: string;
  phone?: string;
}
