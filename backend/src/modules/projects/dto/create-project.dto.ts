import { ProjectConfig, ProjectStatus } from '../entities/project.entity.js';

export class CreateProjectDto {
  courseId!: string; // Dipilih dari dropdown Mata Kuliah milik dosen
  classRoomId?: string; // Opsional: tautkan ke kelas tertentu
  title!: string;
  description?: string;
  config?: ProjectConfig; // Konfigurasi project (rubrik, peer assessment, assessment project, variabel lain)
  status?: ProjectStatus;

  // Opsi US-06: simpan project ini sebagai template untuk project selanjutnya
  saveAsTemplate?: boolean;
  templateName?: string;
  templateDescription?: string;
}
