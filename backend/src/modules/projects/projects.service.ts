import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { randomBytes } from 'crypto';
import {
  Project,
  ProjectConfig,
  ProjectStatus,
} from './entities/project.entity.js';
import { ProjectTemplate } from './entities/project-template.entity.js';
import { Course } from '../courses/entities/course.entity.js';
import { ClassRoom } from '../courses/entities/class-room.entity.js';
import { User } from '../users/entities/user.entity.js';
import { CreateProjectDto } from './dto/create-project.dto.js';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class ProjectsService {
  constructor(private readonly em: EntityManager) {}

  private async generateUniqueInviteCode(): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const bytes = randomBytes(4);
      let suffix = '';
      for (const byte of bytes) {
        suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
      }
      const candidate = `PRJ-${suffix}`;
      const existing = await this.em.findOne(Project, {
        inviteCode: candidate,
      });
      if (!existing) {
        return candidate;
      }
    }
    throw new ConflictException(
      'Gagal menghasilkan kode undangan project unik, silakan coba lagi',
    );
  }

  private normalizeConfig(config?: ProjectConfig): ProjectConfig {
    if (config === undefined) {
      return {
        rubric: [],
        peerAssessment: {},
        assessmentProject: [],
        variables: {},
      };
    }

    if (typeof config !== 'object' || config === null || Array.isArray(config)) {
      throw new BadRequestException(
        'Konfigurasi project harus berupa objek JSON yang valid',
      );
    }

    return {
      rubric: config.rubric ?? [],
      peerAssessment: config.peerAssessment ?? {},
      assessmentProject: config.assessmentProject ?? [],
      variables: config.variables ?? {},
    };
  }

  // =========================================================================
  // US-06: BUAT PROJECT BARU DENGAN OPSI SIMPAN SEBAGAI TEMPLATE
  // =========================================================================

  async createProject(lecturerId: string, dto: CreateProjectDto) {
    const courseId = dto.courseId?.trim();
    const title = dto.title?.trim();

    if (!courseId) {
      throw new BadRequestException('Mata kuliah (courseId) wajib dipilih');
    }
    if (!title) {
      throw new BadRequestException('Judul project wajib diisi');
    }
    if (title.length > 255) {
      throw new BadRequestException('Judul project maksimal 255 karakter');
    }

    const validStatuses = Object.values(ProjectStatus);
    const status = dto.status ?? ProjectStatus.ACTIVE;
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Status project tidak valid');
    }

    const normalizedConfig = this.normalizeConfig(dto.config);

    const saveAsTemplate = dto.saveAsTemplate === true;
    let templateName: string | undefined;
    if (saveAsTemplate) {
      templateName = dto.templateName?.trim() || `Template - ${title}`;
      if (templateName.length > 150) {
        throw new BadRequestException('Nama template maksimal 150 karakter');
      }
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
        'Hanya dosen pembuat mata kuliah yang dapat membuat project pada mata kuliah ini',
      );
    }

    let classRoom: ClassRoom | null = null;
    if (dto.classRoomId?.trim()) {
      classRoom = await this.em.findOne(
        ClassRoom,
        { id: dto.classRoomId.trim() },
        { populate: ['course', 'lecturer'] },
      );
      if (!classRoom) {
        throw new NotFoundException('Kelas tidak ditemukan');
      }
      if (
        classRoom.course.id !== course.id ||
        classRoom.lecturer.id !== lecturerId
      ) {
        throw new ForbiddenException(
          'Kelas tidak sesuai dengan mata kuliah atau dosen pembuat',
        );
      }
    }

    const lecturer = await this.em.findOneOrFail(User, { id: lecturerId });
    const inviteCode = await this.generateUniqueInviteCode();

    const project = this.em.create(Project, {
      course,
      classRoom,
      lecturer,
      title,
      description: dto.description?.trim() || undefined,
      inviteCode,
      config: normalizedConfig,
      status,
    });
    this.em.persist(project);

    let savedTemplate: ProjectTemplate | null = null;
    if (saveAsTemplate && templateName) {
      savedTemplate = this.em.create(ProjectTemplate, {
        lecturer,
        course,
        sourceProject: project,
        name: templateName,
        description:
          dto.templateDescription?.trim() ||
          dto.description?.trim() ||
          undefined,
        config: structuredClone(normalizedConfig),
      });
      this.em.persist(savedTemplate);
    }

    await this.em.flush();

    return {
      message: savedTemplate
        ? 'Project berhasil dibuat dan disimpan sebagai template'
        : 'Project berhasil dibuat',
      project: {
        id: project.id,
        title: project.title,
        description: project.description ?? null,
        inviteCode: project.inviteCode,
        status: project.status,
        config: project.config,
        course: {
          id: course.id,
          code: course.code,
          name: course.name,
        },
        classRoom: classRoom
          ? {
              id: classRoom.id,
              name: classRoom.name,
              classCode: classRoom.classCode,
            }
          : null,
        createdAt: project.createdAt,
      },
      template: savedTemplate
        ? {
            id: savedTemplate.id,
            name: savedTemplate.name,
            description: savedTemplate.description ?? null,
            courseId: course.id,
            sourceProjectId: project.id,
            config: savedTemplate.config,
            createdAt: savedTemplate.createdAt,
          }
        : null,
    };
  }

  async getLecturerProjects(lecturerId: string) {
    const projects = await this.em.find(
      Project,
      { lecturer: lecturerId },
      {
        populate: ['course', 'classRoom'],
        orderBy: { createdAt: 'DESC' },
      },
    );

    return {
      totalProjects: projects.length,
      isEmpty: projects.length === 0,
      projects: projects.map((prj) => ({
        id: prj.id,
        title: prj.title,
        description: prj.description ?? null,
        inviteCode: prj.inviteCode,
        status: prj.status,
        config: prj.config,
        course: {
          id: prj.course.id,
          code: prj.course.code,
          name: prj.course.name,
        },
        classRoom: prj.classRoom
          ? {
              id: prj.classRoom.id,
              name: prj.classRoom.name,
            }
          : null,
        createdAt: prj.createdAt,
      })),
    };
  }

  async getLecturerProjectTemplates(lecturerId: string) {
    const templates = await this.em.find(
      ProjectTemplate,
      { lecturer: lecturerId },
      {
        populate: ['course'],
        orderBy: { createdAt: 'DESC' },
      },
    );

    return {
      totalTemplates: templates.length,
      isEmpty: templates.length === 0,
      templates: templates.map((tpl) => ({
        id: tpl.id,
        name: tpl.name,
        description: tpl.description ?? null,
        course: tpl.course
          ? {
              id: tpl.course.id,
              code: tpl.course.code,
              name: tpl.course.name,
            }
          : null,
        config: tpl.config,
        createdAt: tpl.createdAt,
      })),
    };
  }

  async getProjectById(projectId: string, lecturerId: string) {
    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['course', 'classRoom', 'lecturer'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke project ini');
    }

    return {
      id: project.id,
      title: project.title,
      description: project.description ?? null,
      inviteCode: project.inviteCode,
      status: project.status,
      config: project.config,
      course: {
        id: project.course.id,
        code: project.course.code,
        name: project.course.name,
      },
      classRoom: project.classRoom
        ? {
            id: project.classRoom.id,
            name: project.classRoom.name,
            classCode: project.classRoom.classCode,
          }
        : null,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
