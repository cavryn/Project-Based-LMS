import { ProjectConfig, ProjectStatus } from '../entities/project.entity.js';

export class CreateProjectFromTemplateDto {
  courseId?: string; // Opsional jika template sudah punya course; bisa dipilih dari dropdown MK dosen
  classRoomId?: string; // Opsional: tautkan ke kelas tertentu
  title?: string; // Opsional: default menggunakan nama template
  description?: string; // Opsional: default menggunakan deskripsi template
  status?: ProjectStatus;
  configOverrides?: ProjectConfig; // Opsional: override sebagian config tanpa mengubah template asli
}
