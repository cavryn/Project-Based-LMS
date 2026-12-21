import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { randomInt } from 'crypto';
import { Group } from './entities/group.entity.js';
import { GroupMember, GroupMemberRole } from './entities/group-member.entity.js';
import { Project } from '../projects/entities/project.entity.js';
import { ClassRoom } from '../courses/entities/class-room.entity.js';
import {
  ClassMember,
  ClassMemberStatus,
} from '../courses/entities/class-member.entity.js';
import { User, UserRole } from '../users/entities/user.entity.js';
import { RandomizeGroupsDto } from './dto/randomize-groups.dto.js';

@Injectable()
export class GroupsService {
  constructor(private readonly em: EntityManager) {}

  private sanitizeUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      identifier: user.identifier,
      studyProgram: user.studyProgram ?? null,
      foto: user.foto ?? null,
    };
  }

  private shuffleFisherYates<T>(items: T[]): T[] {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(0, i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // =========================================================================
  // US-08: PEMBAGIAN KELOMPOK ACAK (RANDOMIZE) DENGAN BATAS ANGGOTA MERATA
  // =========================================================================

  async randomizeGroups(
    projectId: string,
    lecturerId: string,
    dto: RandomizeGroupsDto,
  ) {
    const hasGroupCount = dto.groupCount !== undefined;
    const hasMaxMembers = dto.maxMembers !== undefined;

    if (!hasGroupCount && !hasMaxMembers) {
      throw new BadRequestException(
        'Masukkan minimal jumlah kelompok (groupCount) atau batas anggota (maxMembers)',
      );
    }

    if (
      hasGroupCount &&
      (!Number.isInteger(dto.groupCount) || (dto.groupCount ?? 0) < 1)
    ) {
      throw new BadRequestException(
        'Jumlah kelompok (groupCount) harus bilangan bulat minimal 1',
      );
    }

    if (
      hasMaxMembers &&
      (!Number.isInteger(dto.maxMembers) || (dto.maxMembers ?? 0) < 1)
    ) {
      throw new BadRequestException(
        'Batas anggota tiap kelompok (maxMembers) harus bilangan bulat minimal 1',
      );
    }

    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer', 'course', 'classRoom'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat membagi kelompok',
      );
    }

    let targetClassRoom: ClassRoom | null = project.classRoom ?? null;
    if (dto.classRoomId?.trim()) {
      targetClassRoom = await this.em.findOne(
        ClassRoom,
        { id: dto.classRoomId.trim() },
        { populate: ['lecturer', 'course'] },
      );
      if (!targetClassRoom) {
        throw new NotFoundException('Kelas tidak ditemukan');
      }
      if (targetClassRoom.lecturer.id !== lecturerId) {
        throw new ForbiddenException(
          'Anda bukan dosen pengampu pada kelas tersebut',
        );
      }
    }

    if (!targetClassRoom) {
      throw new BadRequestException(
        'Project belum terhubung dengan kelas. Tautkan kelas atau kirim classRoomId terlebih dahulu',
      );
    }

    const classMembers = await this.em.find(
      ClassMember,
      { classRoom: targetClassRoom.id, status: ClassMemberStatus.ACTIVE },
      { populate: ['student'] },
    );

    const totalStudents = classMembers.length;
    if (totalStudents === 0) {
      throw new BadRequestException(
        'Belum ada mahasiswa aktif di kelas ini untuk dibagi ke kelompok',
      );
    }

    let finalGroupCount: number;
    let finalMaxMembers: number;

    if (hasGroupCount && hasMaxMembers) {
      finalGroupCount = dto.groupCount as number;
      finalMaxMembers = dto.maxMembers as number;

      if (finalGroupCount > totalStudents) {
        throw new BadRequestException(
          `Jumlah kelompok (${finalGroupCount}) tidak boleh melebihi jumlah mahasiswa (${totalStudents})`,
        );
      }
      if (finalGroupCount * finalMaxMembers < totalStudents) {
        throw new BadRequestException(
          `Kapasitas tidak mencukupi: ${finalGroupCount} kelompok × ${finalMaxMembers} anggota (${finalGroupCount * finalMaxMembers}) kurang dari total ${totalStudents} mahasiswa`,
        );
      }
    } else if (hasMaxMembers) {
      finalMaxMembers = dto.maxMembers as number;
      finalGroupCount = Math.ceil(totalStudents / finalMaxMembers);
    } else {
      finalGroupCount = dto.groupCount as number;
      if (finalGroupCount > totalStudents) {
        throw new BadRequestException(
          `Jumlah kelompok (${finalGroupCount}) tidak boleh melebihi jumlah mahasiswa (${totalStudents})`,
        );
      }
      finalMaxMembers = Math.ceil(totalStudents / finalGroupCount);
    }

    // Acak mahasiswa dengan Fisher-Yates, lalu distribusi round-robin (selisih maks 1 anggota)
    const shuffledStudents = this.shuffleFisherYates(
      classMembers.map((cm) => cm.student),
    );
    const buckets: User[][] = Array.from({ length: finalGroupCount }, () => []);
    for (let i = 0; i < shuffledStudents.length; i++) {
      buckets[i % finalGroupCount].push(shuffledStudents[i]);
    }

    // Simpan atomik dalam 1 transaksi DB (hapus kelompok lama project ini, lalu insert hasil acak)
    await this.em.transactional(async (txEm) => {
      const txProject = await txEm.findOneOrFail(Project, { id: project.id });
      if (!txProject.classRoom && targetClassRoom) {
        txProject.classRoom = txEm.getReference(ClassRoom, targetClassRoom.id);
      }

      await txEm.nativeDelete(GroupMember, { project: project.id });
      await txEm.nativeDelete(Group, { project: project.id });

      for (let gIdx = 0; gIdx < finalGroupCount; gIdx++) {
        const group = txEm.create(Group, {
          project: txProject,
          name: `Kelompok ${gIdx + 1}`,
          maxMembers: finalMaxMembers,
        });
        txEm.persist(group);

        const membersInGroup = buckets[gIdx];
        for (let mIdx = 0; mIdx < membersInGroup.length; mIdx++) {
          const studentRef = txEm.getReference(User, membersInGroup[mIdx].id);
          const gm = txEm.create(GroupMember, {
            group,
            project: txProject,
            student: studentRef,
            jabatan:
              mIdx === 0 ? GroupMemberRole.KETUA : GroupMemberRole.ANGGOTA,
            peran: undefined,
          });
          txEm.persist(gm);
        }
      }

      await txEm.flush();
    });

    const result = await this.getProjectGroups(
      project.id,
      lecturerId,
      UserRole.DOSEN,
    );

    return {
      message: `Berhasil membagi ${totalStudents} mahasiswa ke dalam ${finalGroupCount} kelompok secara acak`,
      ...result,
    };
  }

  async getProjectGroups(projectId: string, userId: string, role: UserRole) {
    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer', 'classRoom'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (role === UserRole.DOSEN) {
      if (project.lecturer.id !== userId) {
        throw new ForbiddenException(
          'Anda tidak memiliki akses ke daftar kelompok project ini',
        );
      }
    } else if (project.classRoom) {
      const membership = await this.em.findOne(ClassMember, {
        classRoom: project.classRoom.id,
        student: userId,
        status: ClassMemberStatus.ACTIVE,
      });
      if (!membership) {
        throw new ForbiddenException(
          'Anda bukan peserta aktif di kelas project ini',
        );
      }
    }

    const groups = await this.em.find(
      Group,
      { project: project.id },
      { orderBy: { createdAt: 'ASC', name: 'ASC' } },
    );

    const allMembers = await this.em.find(
      GroupMember,
      { project: project.id },
      { populate: ['student', 'group'], orderBy: { joinedAt: 'ASC' } },
    );

    const membersByGroup = new Map<string, GroupMember[]>();
    for (const gm of allMembers) {
      const list = membersByGroup.get(gm.group.id) ?? [];
      list.push(gm);
      membersByGroup.set(gm.group.id, list);
    }

    const formattedGroups = groups.map((group) => {
      const rawMembers = membersByGroup.get(group.id) ?? [];
      // Ketua kelompok selalu diurutkan di posisi paling atas
      const sortedMembers = [...rawMembers].sort((a, b) => {
        if (a.jabatan === GroupMemberRole.KETUA && b.jabatan !== GroupMemberRole.KETUA) {
          return -1;
        }
        if (b.jabatan === GroupMemberRole.KETUA && a.jabatan !== GroupMemberRole.KETUA) {
          return 1;
        }
        return a.joinedAt.getTime() - b.joinedAt.getTime();
      });

      const currentMembers = sortedMembers.length;
      return {
        id: group.id,
        name: group.name,
        maxMembers: group.maxMembers,
        currentMembers,
        remainingSlots: Math.max(0, group.maxMembers - currentMembers),
        isFull: currentMembers >= group.maxMembers,
        members: sortedMembers.map((gm, idx) => ({
          no: idx + 1,
          membershipId: gm.id,
          jabatan: gm.jabatan,
          peran: gm.peran ?? null,
          joinedAt: gm.joinedAt,
          student: this.sanitizeUser(gm.student),
        })),
      };
    });

    return {
      projectId: project.id,
      projectTitle: project.title,
      totalGroups: formattedGroups.length,
      totalAssignedStudents: allMembers.length,
      groups: formattedGroups,
    };
  }
}
