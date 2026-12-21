import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { randomBytes } from 'crypto';
import { Course } from './entities/course.entity.js';
import { ClassRoom } from './entities/class-room.entity.js';
import {
  ClassMember,
  ClassMemberStatus,
} from './entities/class-member.entity.js';
import { User, UserRole } from '../users/entities/user.entity.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { CreateClassRoomDto } from './dto/create-class-room.dto.js';
import { JoinClassByCodeDto } from './dto/join-class-by-code.dto.js';
import { EnrollStudentsDto } from './dto/enroll-students.dto.js';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class CoursesService {
  constructor(private readonly em: EntityManager) {}

  private async generateUniqueClassCode(): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const bytes = randomBytes(4);
      let suffix = '';
      for (const byte of bytes) {
        suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
      }
      const candidate = `PBL-${suffix}`;
      const existing = await this.em.findOne(ClassRoom, {
        classCode: candidate,
      });
      if (!existing) {
        return candidate;
      }
    }
    throw new ConflictException(
      'Gagal menghasilkan kode kelas unik, silakan coba lagi',
    );
  }

  private sanitizeUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      identifier: user.identifier,
      institution: user.institution ?? null,
      studyProgram: user.studyProgram ?? null,
      foto: user.foto ?? null,
    };
  }

  // =========================================================================
  // 1. CRUD MATA KULIAH (KHUSUS DOSEN)
  // =========================================================================

  async createCourse(lecturerId: string, dto: CreateCourseDto) {
    const code = dto.code?.trim();
    const name = dto.name?.trim();

    if (!code || !name) {
      throw new BadRequestException('Kode dan nama mata kuliah wajib diisi');
    }

    const sks = dto.sks ?? 3;
    if (!Number.isInteger(sks) || sks < 1 || sks > 12) {
      throw new BadRequestException('SKS harus berupa bilangan bulat 1–12');
    }

    const lecturer = await this.em.findOneOrFail(User, { id: lecturerId });

    const course = this.em.create(Course, {
      code,
      name,
      description: dto.description?.trim() || undefined,
      sks,
      creator: lecturer,
    });

    await this.em.persistAndFlush(course);

    return {
      message: 'Mata kuliah berhasil dibuat',
      course: {
        id: course.id,
        code: course.code,
        name: course.name,
        description: course.description ?? null,
        sks: course.sks,
        creatorId: lecturer.id,
        createdAt: course.createdAt,
      },
    };
  }

  async findMyCourses(userId: string, role: UserRole) {
    if (role === UserRole.DOSEN) {
      const courses = await this.em.find(
        Course,
        { creator: userId },
        { orderBy: { createdAt: 'DESC' } },
      );

      return courses.map((course) => ({
        id: course.id,
        code: course.code,
        name: course.name,
        description: course.description ?? null,
        sks: course.sks,
        createdAt: course.createdAt,
      }));
    }

    const memberships = await this.em.find(
      ClassMember,
      { student: userId, status: ClassMemberStatus.ACTIVE },
      { populate: ['classRoom', 'classRoom.course', 'classRoom.lecturer'] },
    );

    const uniqueCourses = new Map<string, Course>();
    for (const member of memberships) {
      const course = member.classRoom.course;
      if (!uniqueCourses.has(course.id)) {
        uniqueCourses.set(course.id, course);
      }
    }

    return Array.from(uniqueCourses.values()).map((course) => ({
      id: course.id,
      code: course.code,
      name: course.name,
      description: course.description ?? null,
      sks: course.sks,
      createdAt: course.createdAt,
    }));
  }

  async findCourseById(courseId: string, userId: string, role: UserRole) {
    const course = await this.em.findOne(
      Course,
      { id: courseId },
      { populate: ['creator'] },
    );

    if (!course) {
      throw new NotFoundException('Mata kuliah tidak ditemukan');
    }

    if (role === UserRole.DOSEN) {
      if (course.creator.id !== userId) {
        throw new ForbiddenException(
          'Anda tidak memiliki akses ke mata kuliah ini',
        );
      }

      const classes = await this.em.find(
        ClassRoom,
        { course: course.id },
        { orderBy: { createdAt: 'DESC' } },
      );

      return {
        id: course.id,
        code: course.code,
        name: course.name,
        description: course.description ?? null,
        sks: course.sks,
        creator: this.sanitizeUser(course.creator),
        classes: classes.map((cls) => ({
          id: cls.id,
          name: cls.name,
          academicYear: cls.academicYear ?? null,
          semester: cls.semester ?? null,
          classCode: cls.classCode,
          description: cls.description ?? null,
          isActive: cls.isActive,
        })),
      };
    }

    const memberships = await this.em.find(
      ClassMember,
      {
        student: userId,
        status: ClassMemberStatus.ACTIVE,
        classRoom: { course: course.id },
      },
      { populate: ['classRoom'] },
    );

    if (memberships.length === 0) {
      throw new ForbiddenException(
        'Anda belum terdaftar pada kelas di mata kuliah ini',
      );
    }

    return {
      id: course.id,
      code: course.code,
      name: course.name,
      description: course.description ?? null,
      sks: course.sks,
      creator: this.sanitizeUser(course.creator),
      classes: memberships.map((m) => ({
        id: m.classRoom.id,
        name: m.classRoom.name,
        academicYear: m.classRoom.academicYear ?? null,
        semester: m.classRoom.semester ?? null,
        classCode: m.classRoom.classCode,
        description: m.classRoom.description ?? null,
        isActive: m.classRoom.isActive,
      })),
    };
  }

  async updateCourse(
    courseId: string,
    lecturerId: string,
    dto: UpdateCourseDto,
  ) {
    const course = await this.em.findOne(
      Course,
      { id: courseId },
      { populate: ['creator'] },
    );

    if (!course) {
      throw new NotFoundException('Mata kuliah tidak ditemukan');
    }

    if (course.creator.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat yang dapat mengubah mata kuliah ini',
      );
    }

    if (dto.code !== undefined) {
      const code = dto.code.trim();
      if (!code) {
        throw new BadRequestException('Kode mata kuliah tidak boleh kosong');
      }
      course.code = code;
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) {
        throw new BadRequestException('Nama mata kuliah tidak boleh kosong');
      }
      course.name = name;
    }

    if (dto.description !== undefined) {
      course.description = dto.description.trim() || undefined;
    }

    if (dto.sks !== undefined) {
      if (!Number.isInteger(dto.sks) || dto.sks < 1 || dto.sks > 12) {
        throw new BadRequestException('SKS harus berupa bilangan bulat 1–12');
      }
      course.sks = dto.sks;
    }

    await this.em.flush();

    return {
      message: 'Mata kuliah berhasil diperbarui',
      course: {
        id: course.id,
        code: course.code,
        name: course.name,
        description: course.description ?? null,
        sks: course.sks,
        updatedAt: course.updatedAt,
      },
    };
  }

  async deleteCourse(courseId: string, lecturerId: string) {
    const course = await this.em.findOne(
      Course,
      { id: courseId },
      { populate: ['creator'] },
    );

    if (!course) {
      throw new NotFoundException('Mata kuliah tidak ditemukan');
    }

    if (course.creator.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat yang dapat menghapus mata kuliah ini',
      );
    }

    await this.em.removeAndFlush(course);

    return {
      message: 'Mata kuliah berhasil dihapus',
      id: courseId,
    };
  }

  // =========================================================================
  // 2. KELAS, KODE KELAS & PENDAFTARAN MAHASISWA (US-03)
  // =========================================================================

  async createClassRoom(
    courseId: string,
    lecturerId: string,
    dto: CreateClassRoomDto,
  ) {
    const name = dto.name?.trim();
    if (!name) {
      throw new BadRequestException('Nama kelas wajib diisi');
    }

    const course = await this.em.findOne(
      Course,
      { id: courseId },
      { populate: ['creator'] },
    );

    if (!course) {
      throw new NotFoundException('Mata kuliah tidak ditemukan');
    }

    if (course.creator.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat mata kuliah yang dapat menambahkan kelas',
      );
    }

    let classCode: string;
    if (dto.classCode?.trim()) {
      classCode = dto.classCode.trim().toUpperCase();
      if (classCode.length > 12) {
        throw new BadRequestException('Kode kelas maksimal 12 karakter');
      }
      const existingCode = await this.em.findOne(ClassRoom, { classCode });
      if (existingCode) {
        throw new ConflictException('Kode kelas sudah digunakan');
      }
    } else {
      classCode = await this.generateUniqueClassCode();
    }

    const lecturer = await this.em.findOneOrFail(User, { id: lecturerId });

    const classRoom = this.em.create(ClassRoom, {
      course,
      lecturer,
      name,
      academicYear: dto.academicYear?.trim() || undefined,
      semester: dto.semester?.trim() || undefined,
      classCode,
      description: dto.description?.trim() || undefined,
      isActive: true,
    });

    await this.em.persistAndFlush(classRoom);

    return {
      message: 'Kelas berhasil dibuat',
      classRoom: {
        id: classRoom.id,
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        name: classRoom.name,
        academicYear: classRoom.academicYear ?? null,
        semester: classRoom.semester ?? null,
        classCode: classRoom.classCode,
        description: classRoom.description ?? null,
        isActive: classRoom.isActive,
        createdAt: classRoom.createdAt,
      },
    };
  }

  async regenerateClassCode(classId: string, lecturerId: string) {
    const classRoom = await this.em.findOne(
      ClassRoom,
      { id: classId },
      { populate: ['lecturer'] },
    );

    if (!classRoom) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    if (classRoom.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pengampu yang dapat mengubah kode kelas',
      );
    }

    classRoom.classCode = await this.generateUniqueClassCode();
    await this.em.flush();

    return {
      message: 'Kode kelas berhasil diperbarui',
      classId: classRoom.id,
      classCode: classRoom.classCode,
    };
  }

  async joinClassByCode(studentId: string, dto: JoinClassByCodeDto) {
    const code = dto.classCode?.trim().toUpperCase();
    if (!code) {
      throw new BadRequestException('Kode kelas wajib diisi');
    }

    const classRoom = await this.em.findOne(
      ClassRoom,
      { classCode: code, isActive: true },
      { populate: ['course', 'lecturer'] },
    );

    if (!classRoom) {
      throw new NotFoundException(
        'Kode kelas tidak ditemukan atau kelas sudah tidak aktif',
      );
    }

    const existingMember = await this.em.findOne(ClassMember, {
      classRoom: classRoom.id,
      student: studentId,
    });

    if (existingMember) {
      if (existingMember.status === ClassMemberStatus.ACTIVE) {
        throw new ConflictException('Anda sudah terdaftar di kelas ini');
      }
      existingMember.status = ClassMemberStatus.ACTIVE;
      existingMember.joinedAt = new Date();
      await this.em.flush();

      return {
        message: 'Berhasil bergabung kembali ke kelas',
        classRoom: {
          id: classRoom.id,
          name: classRoom.name,
          classCode: classRoom.classCode,
          course: {
            id: classRoom.course.id,
            code: classRoom.course.code,
            name: classRoom.course.name,
          },
          lecturer: this.sanitizeUser(classRoom.lecturer),
        },
      };
    }

    const student = await this.em.findOneOrFail(User, { id: studentId });
    const member = this.em.create(ClassMember, {
      classRoom,
      student,
      status: ClassMemberStatus.ACTIVE,
    });

    await this.em.persistAndFlush(member);

    return {
      message: 'Berhasil bergabung ke kelas',
      classRoom: {
        id: classRoom.id,
        name: classRoom.name,
        classCode: classRoom.classCode,
        course: {
          id: classRoom.course.id,
          code: classRoom.course.code,
          name: classRoom.course.name,
        },
        lecturer: this.sanitizeUser(classRoom.lecturer),
      },
    };
  }

  async enrollStudents(
    classId: string,
    lecturerId: string,
    dto: EnrollStudentsDto,
  ) {
    if (!Array.isArray(dto.identities) || dto.identities.length === 0) {
      throw new BadRequestException(
        'Daftar NIM atau email mahasiswa wajib diisi minimal 1',
      );
    }

    const classRoom = await this.em.findOne(
      ClassRoom,
      { id: classId },
      { populate: ['lecturer'] },
    );

    if (!classRoom) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    if (classRoom.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pengampu yang dapat mendaftarkan mahasiswa ke kelas ini',
      );
    }

    const uniqueIdentities = Array.from(
      new Set(
        dto.identities
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
      ),
    );

    const enrolled: Array<{ id: string; name: string; identifier: string }> =
      [];
    const alreadyEnrolled: string[] = [];
    const notFound: string[] = [];

    for (const identity of uniqueIdentities) {
      const student = await this.em.findOne(User, {
        $or: [{ identifier: identity }, { email: identity }],
        role: UserRole.MAHASISWA,
      });

      if (!student) {
        notFound.push(identity);
        continue;
      }

      const existing = await this.em.findOne(ClassMember, {
        classRoom: classRoom.id,
        student: student.id,
      });

      if (existing) {
        if (existing.status === ClassMemberStatus.ACTIVE) {
          alreadyEnrolled.push(identity);
          continue;
        }
        existing.status = ClassMemberStatus.ACTIVE;
        existing.joinedAt = new Date();
      } else {
        const member = this.em.create(ClassMember, {
          classRoom,
          student,
          status: ClassMemberStatus.ACTIVE,
        });
        this.em.persist(member);
      }

      enrolled.push({
        id: student.id,
        name: student.name,
        identifier: student.identifier,
      });
    }

    await this.em.flush();

    return {
      message: 'Proses pendaftaran mahasiswa selesai',
      summary: {
        enrolledCount: enrolled.length,
        alreadyEnrolledCount: alreadyEnrolled.length,
        notFoundCount: notFound.length,
      },
      enrolled,
      alreadyEnrolled,
      notFound,
    };
  }

  async getClassMembers(classId: string, userId: string, role: UserRole) {
    const classRoom = await this.em.findOne(
      ClassRoom,
      { id: classId },
      { populate: ['course', 'lecturer'] },
    );

    if (!classRoom) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    if (role === UserRole.DOSEN) {
      if (classRoom.lecturer.id !== userId) {
        throw new ForbiddenException(
          'Anda tidak memiliki akses ke daftar peserta kelas ini',
        );
      }
    } else {
      const membership = await this.em.findOne(ClassMember, {
        classRoom: classRoom.id,
        student: userId,
        status: ClassMemberStatus.ACTIVE,
      });
      if (!membership) {
        throw new ForbiddenException('Anda bukan peserta aktif kelas ini');
      }
    }

    const members = await this.em.find(
      ClassMember,
      { classRoom: classRoom.id, status: ClassMemberStatus.ACTIVE },
      { populate: ['student'], orderBy: { joinedAt: 'ASC' } },
    );

    return {
      classRoom: {
        id: classRoom.id,
        name: classRoom.name,
        classCode: classRoom.classCode,
        academicYear: classRoom.academicYear ?? null,
        semester: classRoom.semester ?? null,
        course: {
          id: classRoom.course.id,
          code: classRoom.course.code,
          name: classRoom.course.name,
        },
      },
      lecturer: this.sanitizeUser(classRoom.lecturer),
      totalStudents: members.length,
      students: members.map((member) => ({
        membershipId: member.id,
        status: member.status,
        joinedAt: member.joinedAt,
        ...this.sanitizeUser(member.student),
      })),
    };
  }

  // =========================================================================
  // 3. DASHBOARD MAHASISWA — DAFTAR KELAS YANG DIIKUTI & DETAIL KELAS (US-04)
  // =========================================================================

  async getStudentEnrolledClasses(studentId: string) {
    const memberships = await this.em.find(
      ClassMember,
      {
        student: studentId,
        status: ClassMemberStatus.ACTIVE,
        classRoom: { isActive: true },
      },
      {
        populate: ['classRoom', 'classRoom.course', 'classRoom.lecturer'],
        orderBy: { joinedAt: 'DESC' },
      },
    );

    if (memberships.length === 0) {
      return {
        totalClasses: 0,
        isEmpty: true,
        message:
          'Anda belum mengikuti kelas manapun. Masukkan kode kelas dari dosen untuk bergabung.',
        classes: [],
      };
    }

    const classes = await Promise.all(
      memberships.map(async (membership) => {
        const cls = membership.classRoom;
        const totalStudents = await this.em.count(ClassMember, {
          classRoom: cls.id,
          status: ClassMemberStatus.ACTIVE,
        });

        return {
          id: cls.id,
          name: cls.name,
          academicYear: cls.academicYear ?? null,
          semester: cls.semester ?? null,
          classCode: cls.classCode,
          description: cls.description ?? null,
          isActive: cls.isActive,
          joinedAt: membership.joinedAt,
          totalStudents,
          course: {
            id: cls.course.id,
            code: cls.course.code,
            name: cls.course.name,
            sks: cls.course.sks,
          },
          lecturer: this.sanitizeUser(cls.lecturer),
        };
      }),
    );

    return {
      totalClasses: classes.length,
      isEmpty: false,
      message: 'Daftar kelas yang diikuti berhasil dimuat',
      classes,
    };
  }

  async getClassDetail(classId: string, userId: string, role: UserRole) {
    const classRoom = await this.em.findOne(
      ClassRoom,
      { id: classId },
      { populate: ['course', 'lecturer'] },
    );

    if (!classRoom) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    let joinedAt: Date | null = null;

    if (role === UserRole.DOSEN) {
      if (classRoom.lecturer.id !== userId) {
        throw new ForbiddenException(
          'Anda tidak memiliki akses ke detail kelas ini',
        );
      }
    } else {
      const membership = await this.em.findOne(ClassMember, {
        classRoom: classRoom.id,
        student: userId,
        status: ClassMemberStatus.ACTIVE,
      });

      if (!membership) {
        throw new ForbiddenException(
          'Anda tidak terdaftar sebagai peserta aktif di kelas ini',
        );
      }
      joinedAt = membership.joinedAt;
    }

    const totalStudents = await this.em.count(ClassMember, {
      classRoom: classRoom.id,
      status: ClassMemberStatus.ACTIVE,
    });

    return {
      id: classRoom.id,
      name: classRoom.name,
      academicYear: classRoom.academicYear ?? null,
      semester: classRoom.semester ?? null,
      classCode: classRoom.classCode,
      description: classRoom.description ?? null,
      isActive: classRoom.isActive,
      createdAt: classRoom.createdAt,
      joinedAt,
      totalStudents,
      course: {
        id: classRoom.course.id,
        code: classRoom.course.code,
        name: classRoom.course.name,
        description: classRoom.course.description ?? null,
        sks: classRoom.course.sks,
      },
      lecturer: this.sanitizeUser(classRoom.lecturer),
    };
  }

  // =========================================================================
  // 4. DASHBOARD DOSEN — DAFTAR KELAS YANG DIBUAT DOSEN (US-05)
  // =========================================================================

  async getLecturerCreatedClasses(lecturerId: string) {
    const classRooms = await this.em.find(
      ClassRoom,
      { lecturer: lecturerId },
      {
        populate: ['course', 'lecturer'],
        orderBy: { createdAt: 'DESC' },
      },
    );

    if (classRooms.length === 0) {
      return {
        totalClasses: 0,
        isEmpty: true,
        message:
          'Anda belum membuat kelas apapun. Buat mata kuliah dan kelas baru untuk memulai.',
        classes: [],
      };
    }

    const classes = await Promise.all(
      classRooms.map(async (cls) => {
        const totalStudents = await this.em.count(ClassMember, {
          classRoom: cls.id,
          status: ClassMemberStatus.ACTIVE,
        });

        return {
          id: cls.id,
          name: cls.name,
          academicYear: cls.academicYear ?? null,
          semester: cls.semester ?? null,
          classCode: cls.classCode,
          description: cls.description ?? null,
          isActive: cls.isActive,
          createdAt: cls.createdAt,
          totalStudents,
          course: {
            id: cls.course.id,
            code: cls.course.code,
            name: cls.course.name,
            sks: cls.course.sks,
          },
          lecturer: this.sanitizeUser(cls.lecturer),
        };
      }),
    );

    return {
      totalClasses: classes.length,
      isEmpty: false,
      message: 'Daftar kelas yang dibuat berhasil dimuat',
      classes,
    };
  }

  async getMyClassesByRole(userId: string, role: UserRole) {
    if (role === UserRole.DOSEN) {
      return this.getLecturerCreatedClasses(userId);
    }
    return this.getStudentEnrolledClasses(userId);
  }
}
