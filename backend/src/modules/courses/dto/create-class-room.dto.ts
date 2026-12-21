export class CreateClassRoomDto {
  name!: string;
  academicYear?: string;
  semester?: string;
  description?: string;
  classCode?: string; // Opsional: jika kosong akan di-generate otomatis oleh sistem
}
