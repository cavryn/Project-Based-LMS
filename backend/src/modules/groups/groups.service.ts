import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  EntityManager,
  LockMode,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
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
import { CreateGroupSlotsDto } from './dto/create-group-slots.dto.js';
import { SetStudentGroupAccessDto } from './dto/set-student-group-access.dto.js';
import { JoinGroupDto } from './dto/join-group.dto.js';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto.js';
import { AddGroupDto } from './dto/add-group.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import { AssignGroupMemberDto } from './dto/assign-group-member.dto.js';
import { MoveGroupMemberDto } from './dto/move-group-member.dto.js';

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

  private isStudentGroupEditAllowed(project: Project): boolean {
    return project.config?.variables?.allowStudentGroupEdit === true;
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
      allowStudentGroupEdit: this.isStudentGroupEditAllowed(project),
      totalGroups: formattedGroups.length,
      totalAssignedStudents: allMembers.length,
      groups: formattedGroups,
    };
  }

  // =========================================================================
  // US-09: IZIN AKSES MAHASISWA, SLOT KELOMPOK, SELF-ENROLL (ROW LOCK) & EDIT
  // =========================================================================

  async setStudentGroupAccess(
    projectId: string,
    lecturerId: string,
    dto: SetStudentGroupAccessDto,
  ) {
    if (typeof dto.allowStudentGroupEdit !== 'boolean') {
      throw new BadRequestException(
        'allowStudentGroupEdit harus berupa boolean (true/false)',
      );
    }

    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat mengatur izin akses kelompok mahasiswa',
      );
    }

    const currentConfig = project.config ?? {};
    project.config = {
      ...currentConfig,
      variables: {
        ...currentConfig.variables,
        allowStudentGroupEdit: dto.allowStudentGroupEdit,
      },
    };

    await this.em.flush();

    return {
      message: dto.allowStudentGroupEdit
        ? 'Izin edit Buat Kelompok untuk mahasiswa berhasil diaktifkan'
        : 'Izin edit Buat Kelompok untuk mahasiswa berhasil dinonaktifkan',
      projectId: project.id,
      allowStudentGroupEdit: dto.allowStudentGroupEdit,
    };
  }

  async createGroupSlots(
    projectId: string,
    lecturerId: string,
    dto: CreateGroupSlotsDto,
  ) {
    if (!Number.isInteger(dto.groupCount) || dto.groupCount < 1) {
      throw new BadRequestException(
        'Jumlah kelompok (groupCount) harus bilangan bulat minimal 1',
      );
    }
    if (!Number.isInteger(dto.maxMembers) || dto.maxMembers < 1) {
      throw new BadRequestException(
        'Kuota maksimal anggota (maxMembers) harus bilangan bulat minimal 1',
      );
    }

    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer', 'classRoom'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat membuat slot kelompok',
      );
    }

    let targetClassRoom: ClassRoom | null = project.classRoom ?? null;
    if (dto.classRoomId?.trim()) {
      targetClassRoom = await this.em.findOne(
        ClassRoom,
        { id: dto.classRoomId.trim() },
        { populate: ['lecturer'] },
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

    await this.em.transactional(async (txEm) => {
      const txProject = await txEm.findOneOrFail(Project, { id: project.id });
      if (!txProject.classRoom && targetClassRoom) {
        txProject.classRoom = txEm.getReference(ClassRoom, targetClassRoom.id);
      }
      if (typeof dto.allowStudentGroupEdit === 'boolean') {
        const currentConfig = txProject.config ?? {};
        txProject.config = {
          ...currentConfig,
          variables: {
            ...currentConfig.variables,
            allowStudentGroupEdit: dto.allowStudentGroupEdit,
          },
        };
      }

      await txEm.nativeDelete(GroupMember, { project: project.id });
      await txEm.nativeDelete(Group, { project: project.id });

      for (let i = 1; i <= dto.groupCount; i++) {
        const group = txEm.create(Group, {
          project: txProject,
          name: `Kelompok ${i}`,
          maxMembers: dto.maxMembers,
        });
        txEm.persist(group);
      }

      await txEm.flush();
    });

    const result = await this.getProjectGroups(
      project.id,
      lecturerId,
      UserRole.DOSEN,
    );

    return {
      message: `Berhasil membuat ${dto.groupCount} slot kelompok (kuota ${dto.maxMembers} mahasiswa/kelompok)`,
      ...result,
    };
  }

  async joinGroupSlot(
    groupId: string,
    studentId: string,
    dto?: JoinGroupDto,
  ) {
    try {
      return await this.em.transactional(async (txEm) => {
        // Pessimistic write lock (SELECT ... FOR UPDATE) pada baris Group agar aman dari race condition
        const group = await txEm.findOne(
          Group,
          { id: groupId },
          { lockMode: LockMode.PESSIMISTIC_WRITE },
        );

        if (!group) {
          throw new NotFoundException('Kelompok tidak ditemukan');
        }

        const project = await txEm.findOneOrFail(
          Project,
          { id: group.project.id },
          { populate: ['classRoom'] },
        );

        // Cek izin akses edit Buat Kelompok dari dosen
        if (!this.isStudentGroupEditAllowed(project)) {
          throw new ForbiddenException(
            'Dosen belum memberikan izin akses edit Buat Kelompok pada project ini',
          );
        }

        // Cek mahasiswa terdaftar aktif di kelas project (jika project terhubung ke kelas)
        if (project.classRoom) {
          const classMembership = await txEm.findOne(ClassMember, {
            classRoom: project.classRoom.id,
            student: studentId,
            status: ClassMemberStatus.ACTIVE,
          });
          if (!classMembership) {
            throw new ForbiddenException(
              'Anda bukan peserta aktif di kelas project ini',
            );
          }
        }

        // Cegah mahasiswa masuk lebih dari 1 kelompok pada project yang sama
        const existingInProject = await txEm.findOne(GroupMember, {
          project: project.id,
          student: studentId,
        });
        if (existingInProject) {
          throw new ConflictException(
            'Anda sudah bergabung di sebuah kelompok pada project ini',
          );
        }

        // Hitung ulang kuota secara real-time di dalam lock
        const currentCount = await txEm.count(GroupMember, {
          group: group.id,
        });
        if (currentCount >= group.maxMembers) {
          throw new ConflictException('Slot kelompok sudah penuh');
        }

        const student = await txEm.findOneOrFail(User, { id: studentId });
        const peran = dto?.peran?.trim() || undefined;
        if (peran && peran.length > 100) {
          throw new BadRequestException('Peran maksimal 100 karakter');
        }

        const member = txEm.create(GroupMember, {
          group,
          project,
          student,
          jabatan:
            currentCount === 0
              ? GroupMemberRole.KETUA
              : GroupMemberRole.ANGGOTA,
          peran,
        });

        await txEm.persistAndFlush(member);

        const newCount = currentCount + 1;
        return {
          message: `Berhasil bergabung ke ${group.name}`,
          group: {
            id: group.id,
            name: group.name,
            maxMembers: group.maxMembers,
            currentMembers: newCount,
            remainingSlots: Math.max(0, group.maxMembers - newCount),
            isFull: newCount >= group.maxMembers,
          },
          membership: {
            membershipId: member.id,
            jabatan: member.jabatan,
            peran: member.peran ?? null,
            joinedAt: member.joinedAt,
            student: this.sanitizeUser(student),
          },
        };
      });
    } catch (err) {
      if (err instanceof UniqueConstraintViolationException) {
        throw new ConflictException(
          'Anda sudah bergabung di sebuah kelompok pada project ini',
        );
      }
      throw err;
    }
  }

  async updateGroupMember(
    membershipId: string,
    userId: string,
    role: UserRole,
    dto: UpdateGroupMemberDto,
  ) {
    if (dto.jabatan !== undefined) {
      const validRoles = Object.values(GroupMemberRole);
      if (!validRoles.includes(dto.jabatan)) {
        throw new BadRequestException(
          'Jabatan harus bernilai "ketua" atau "anggota"',
        );
      }
    }

    if (dto.peran !== undefined && dto.peran.trim().length > 100) {
      throw new BadRequestException('Peran maksimal 100 karakter');
    }

    return this.em.transactional(async (txEm) => {
      const member = await txEm.findOne(
        GroupMember,
        { id: membershipId },
        { populate: ['group', 'project', 'project.lecturer', 'student'] },
      );

      if (!member) {
        throw new NotFoundException('Data anggota kelompok tidak ditemukan');
      }

      const project = member.project;

      if (role === UserRole.DOSEN) {
        if (project.lecturer.id !== userId) {
          throw new ForbiddenException(
            'Hanya dosen pembuat project yang dapat mengubah anggota kelompok ini',
          );
        }
      } else {
        if (!this.isStudentGroupEditAllowed(project)) {
          throw new ForbiddenException(
            'Dosen belum memberikan izin akses edit Buat Kelompok pada project ini',
          );
        }
        const requesterMembership = await txEm.findOne(GroupMember, {
          group: member.group.id,
          student: userId,
        });
        if (!requesterMembership) {
          throw new ForbiddenException(
            'Anda hanya dapat mengedit data anggota pada kelompok sendiri',
          );
        }
      }

      if (dto.jabatan === GroupMemberRole.KETUA) {
        // Pastikan hanya ada 1 ketua per kelompok agar selalu berada di posisi paling atas
        const existingLeaders = await txEm.find(GroupMember, {
          group: member.group.id,
          jabatan: GroupMemberRole.KETUA,
        });
        for (const leader of existingLeaders) {
          if (leader.id !== member.id) {
            leader.jabatan = GroupMemberRole.ANGGOTA;
          }
        }
        member.jabatan = GroupMemberRole.KETUA;
      } else if (dto.jabatan === GroupMemberRole.ANGGOTA) {
        member.jabatan = GroupMemberRole.ANGGOTA;
      }

      if (dto.peran !== undefined) {
        member.peran = dto.peran.trim() || undefined;
      }

      await txEm.flush();

      return {
        message: 'Data anggota kelompok berhasil diperbarui',
        membership: {
          membershipId: member.id,
          groupId: member.group.id,
          jabatan: member.jabatan,
          peran: member.peran ?? null,
          joinedAt: member.joinedAt,
          student: this.sanitizeUser(member.student),
        },
      };
    });
  }

  async deleteGroup(groupId: string, lecturerId: string) {
    return this.em.transactional(async (txEm) => {
      const group = await txEm.findOne(
        Group,
        { id: groupId },
        { populate: ['project', 'project.lecturer'] },
      );

      if (!group) {
        throw new NotFoundException('Kelompok tidak ditemukan');
      }

      if (group.project.lecturer.id !== lecturerId) {
        throw new ForbiddenException(
          'Hanya dosen pembuat project yang dapat menghapus kelompok ini',
        );
      }

      await txEm.nativeDelete(GroupMember, { group: group.id });
      await txEm.nativeDelete(Group, { id: group.id });

      return {
        message: 'Kelompok berhasil dihapus',
        id: groupId,
      };
    });
  }

  // =========================================================================
  // US-10: TAMBAH 1 TABEL KELOMPOK, UBAH KUOTA/NAMA, & MAHASISWA KELUAR/PINDAH
  // =========================================================================

  async addGroup(projectId: string, lecturerId: string, dto?: AddGroupDto) {
    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer', 'classRoom'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat menambahkan kelompok',
      );
    }

    if (
      dto?.maxMembers !== undefined &&
      (!Number.isInteger(dto.maxMembers) || dto.maxMembers < 1)
    ) {
      throw new BadRequestException(
        'Kuota maksimal anggota (maxMembers) harus bilangan bulat minimal 1',
      );
    }

    const existingGroups = await this.em.find(
      Group,
      { project: project.id },
      { orderBy: { createdAt: 'ASC' } },
    );

    let groupName: string;
    if (dto?.name?.trim()) {
      groupName = dto.name.trim();
      if (groupName.length > 100) {
        throw new BadRequestException('Nama kelompok maksimal 100 karakter');
      }
      const duplicate = existingGroups.some(
        (g) => g.name.toLowerCase() === groupName.toLowerCase(),
      );
      if (duplicate) {
        throw new ConflictException(
          `Kelompok dengan nama "${groupName}" sudah ada pada project ini`,
        );
      }
    } else {
      const existingNames = new Set(
        existingGroups.map((g) => g.name.toLowerCase()),
      );
      let nextNum = existingGroups.length + 1;
      while (existingNames.has(`kelompok ${nextNum}`)) {
        nextNum++;
      }
      groupName = `Kelompok ${nextNum}`;
    }

    const defaultMaxMembers =
      existingGroups.length > 0
        ? existingGroups[existingGroups.length - 1].maxMembers
        : 5;
    const maxMembers = dto?.maxMembers ?? defaultMaxMembers;

    if (!project.classRoom && dto?.classRoomId?.trim()) {
      const classRoom = await this.em.findOne(
        ClassRoom,
        { id: dto.classRoomId.trim() },
        { populate: ['lecturer'] },
      );
      if (!classRoom) {
        throw new NotFoundException('Kelas tidak ditemukan');
      }
      if (classRoom.lecturer.id !== lecturerId) {
        throw new ForbiddenException(
          'Anda bukan dosen pengampu pada kelas tersebut',
        );
      }
      project.classRoom = classRoom;
    }

    const group = this.em.create(Group, {
      project,
      name: groupName,
      maxMembers,
    });

    await this.em.persistAndFlush(group);

    return {
      message: `${group.name} berhasil ditambahkan`,
      group: {
        id: group.id,
        name: group.name,
        maxMembers: group.maxMembers,
        currentMembers: 0,
        remainingSlots: group.maxMembers,
        isFull: false,
        members: [],
      },
    };
  }

  async updateGroup(
    groupId: string,
    lecturerId: string,
    dto: UpdateGroupDto,
  ) {
    const group = await this.em.findOne(
      Group,
      { id: groupId },
      { populate: ['project', 'project.lecturer'] },
    );

    if (!group) {
      throw new NotFoundException('Kelompok tidak ditemukan');
    }

    if (group.project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat mengubah pengaturan kelompok ini',
      );
    }

    const currentMembers = await this.em.count(GroupMember, {
      group: group.id,
    });

    if (dto.name !== undefined) {
      const trimmedName = dto.name.trim();
      if (!trimmedName) {
        throw new BadRequestException('Nama kelompok tidak boleh kosong');
      }
      if (trimmedName.length > 100) {
        throw new BadRequestException('Nama kelompok maksimal 100 karakter');
      }
      const duplicate = await this.em.findOne(Group, {
        project: group.project.id,
        name: trimmedName,
        id: { $ne: group.id },
      });
      if (duplicate) {
        throw new ConflictException(
          `Kelompok dengan nama "${trimmedName}" sudah ada pada project ini`,
        );
      }
      group.name = trimmedName;
    }

    if (dto.maxMembers !== undefined) {
      if (!Number.isInteger(dto.maxMembers) || dto.maxMembers < 1) {
        throw new BadRequestException(
          'Kuota maksimal anggota (maxMembers) harus bilangan bulat minimal 1',
        );
      }
      if (dto.maxMembers < currentMembers) {
        throw new BadRequestException(
          `Kuota maksimal (${dto.maxMembers}) tidak boleh lebih kecil dari jumlah anggota saat ini (${currentMembers})`,
        );
      }
      group.maxMembers = dto.maxMembers;
    }

    await this.em.flush();

    return {
      message: 'Pengaturan kelompok berhasil diperbarui',
      group: {
        id: group.id,
        name: group.name,
        maxMembers: group.maxMembers,
        currentMembers,
        remainingSlots: Math.max(0, group.maxMembers - currentMembers),
        isFull: currentMembers >= group.maxMembers,
      },
    };
  }

  async leaveGroup(groupId: string, studentId: string) {
    return this.em.transactional(async (txEm) => {
      const group = await txEm.findOne(
        Group,
        { id: groupId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );

      if (!group) {
        throw new NotFoundException('Kelompok tidak ditemukan');
      }

      const project = await txEm.findOneOrFail(Project, {
        id: group.project.id,
      });

      if (!this.isStudentGroupEditAllowed(project)) {
        throw new ForbiddenException(
          'Dosen belum memberikan izin akses edit Buat Kelompok pada project ini',
        );
      }

      const member = await txEm.findOne(GroupMember, {
        group: group.id,
        student: studentId,
      });

      if (!member) {
        throw new NotFoundException('Anda tidak terdaftar di kelompok ini');
      }

      const wasLeader = member.jabatan === GroupMemberRole.KETUA;
      await txEm.nativeDelete(GroupMember, { id: member.id });

      if (wasLeader) {
        const nextMember = await txEm.findOne(
          GroupMember,
          { group: group.id },
          { orderBy: { joinedAt: 'ASC' } },
        );
        if (nextMember) {
          nextMember.jabatan = GroupMemberRole.KETUA;
          await txEm.flush();
        }
      }

      const newCount = await txEm.count(GroupMember, { group: group.id });

      return {
        message: `Berhasil keluar dari ${group.name}`,
        group: {
          id: group.id,
          name: group.name,
          maxMembers: group.maxMembers,
          currentMembers: newCount,
          remainingSlots: Math.max(0, group.maxMembers - newCount),
          isFull: newCount >= group.maxMembers,
        },
      };
    });
  }

  // =========================================================================
  // US-11: PENEMPATAN & PEMINDAHAN ANGGOTA KELOMPOK MANUAL OLEH DOSEN
  // =========================================================================

  async getUnassignedStudents(projectId: string, lecturerId: string) {
    const project = await this.em.findOne(
      Project,
      { id: projectId },
      { populate: ['lecturer', 'classRoom'] },
    );

    if (!project) {
      throw new NotFoundException('Project tidak ditemukan');
    }

    if (project.lecturer.id !== lecturerId) {
      throw new ForbiddenException(
        'Hanya dosen pembuat project yang dapat melihat daftar mahasiswa belum berkelompok',
      );
    }

    if (!project.classRoom) {
      return {
        projectId: project.id,
        totalUnassigned: 0,
        students: [],
      };
    }

    const activeClassMembers = await this.em.find(
      ClassMember,
      { classRoom: project.classRoom.id, status: ClassMemberStatus.ACTIVE },
      { populate: ['student'], orderBy: { joinedAt: 'ASC' } },
    );

    const assignedMembers = await this.em.find(
      GroupMember,
      { project: project.id },
      { populate: ['student'] },
    );

    const assignedStudentIds = new Set(
      assignedMembers.map((gm) => gm.student.id),
    );

    const unassigned = activeClassMembers
      .filter((cm) => !assignedStudentIds.has(cm.student.id))
      .map((cm) => this.sanitizeUser(cm.student));

    return {
      projectId: project.id,
      totalUnassigned: unassigned.length,
      students: unassigned,
    };
  }

  async assignMemberManual(
    groupId: string,
    lecturerId: string,
    dto: AssignGroupMemberDto,
  ) {
    const studentId = dto.studentId?.trim();
    if (!studentId) {
      throw new BadRequestException('studentId wajib diisi');
    }

    if (dto.jabatan !== undefined) {
      const validRoles = Object.values(GroupMemberRole);
      if (!validRoles.includes(dto.jabatan)) {
        throw new BadRequestException(
          'Jabatan harus bernilai "ketua" atau "anggota"',
        );
      }
    }

    const peran = dto.peran?.trim() || undefined;
    if (peran && peran.length > 100) {
      throw new BadRequestException('Peran maksimal 100 karakter');
    }

    try {
      return await this.em.transactional(async (txEm) => {
        const group = await txEm.findOne(
          Group,
          { id: groupId },
          { lockMode: LockMode.PESSIMISTIC_WRITE },
        );

        if (!group) {
          throw new NotFoundException('Kelompok tidak ditemukan');
        }

        const project = await txEm.findOneOrFail(
          Project,
          { id: group.project.id },
          { populate: ['lecturer', 'classRoom'] },
        );

        if (project.lecturer.id !== lecturerId) {
          throw new ForbiddenException(
            'Hanya dosen pembuat project yang dapat menempatkan anggota kelompok secara manual',
          );
        }

        const student = await txEm.findOne(User, {
          id: studentId,
          role: UserRole.MAHASISWA,
        });
        if (!student) {
          throw new NotFoundException('Mahasiswa tidak ditemukan');
        }

        if (project.classRoom) {
          const classMembership = await txEm.findOne(ClassMember, {
            classRoom: project.classRoom.id,
            student: student.id,
            status: ClassMemberStatus.ACTIVE,
          });
          if (!classMembership) {
            throw new BadRequestException(
              'Mahasiswa tersebut bukan peserta aktif di kelas project ini',
            );
          }
        }

        const existingInProject = await txEm.findOne(GroupMember, {
          project: project.id,
          student: student.id,
        });
        if (existingInProject) {
          throw new ConflictException(
            'Mahasiswa sudah tergabung di sebuah kelompok pada project ini. Gunakan fitur pindah kelompok jika ingin memindahkannya.',
          );
        }

        const currentCount = await txEm.count(GroupMember, {
          group: group.id,
        });
        if (currentCount >= group.maxMembers) {
          throw new ConflictException('Slot kelompok tujuan sudah penuh');
        }

        const desiredJabatan =
          dto.jabatan ??
          (currentCount === 0
            ? GroupMemberRole.KETUA
            : GroupMemberRole.ANGGOTA);

        if (desiredJabatan === GroupMemberRole.KETUA) {
          const existingLeaders = await txEm.find(GroupMember, {
            group: group.id,
            jabatan: GroupMemberRole.KETUA,
          });
          for (const leader of existingLeaders) {
            leader.jabatan = GroupMemberRole.ANGGOTA;
          }
        }

        const member = txEm.create(GroupMember, {
          group,
          project,
          student,
          jabatan: desiredJabatan,
          peran,
        });

        await txEm.persistAndFlush(member);

        const newCount = currentCount + 1;
        return {
          message: `${student.name} berhasil ditempatkan ke ${group.name}`,
          group: {
            id: group.id,
            name: group.name,
            maxMembers: group.maxMembers,
            currentMembers: newCount,
            remainingSlots: Math.max(0, group.maxMembers - newCount),
            isFull: newCount >= group.maxMembers,
          },
          membership: {
            membershipId: member.id,
            groupId: group.id,
            jabatan: member.jabatan,
            peran: member.peran ?? null,
            joinedAt: member.joinedAt,
            student: this.sanitizeUser(student),
          },
        };
      });
    } catch (err) {
      if (err instanceof UniqueConstraintViolationException) {
        throw new ConflictException(
          'Mahasiswa sudah tergabung di sebuah kelompok pada project ini',
        );
      }
      throw err;
    }
  }

  async moveMemberManual(
    membershipId: string,
    lecturerId: string,
    dto: MoveGroupMemberDto,
  ) {
    const targetGroupId = dto.targetGroupId?.trim();
    if (!targetGroupId) {
      throw new BadRequestException('targetGroupId wajib diisi');
    }

    return this.em.transactional(async (txEm) => {
      const member = await txEm.findOne(
        GroupMember,
        { id: membershipId },
        { populate: ['group', 'project', 'project.lecturer', 'student'] },
      );

      if (!member) {
        throw new NotFoundException('Data anggota kelompok tidak ditemukan');
      }

      if (member.project.lecturer.id !== lecturerId) {
        throw new ForbiddenException(
          'Hanya dosen pembuat project yang dapat memindahkan anggota kelompok',
        );
      }

      const sourceGroupId = member.group.id;
      if (sourceGroupId === targetGroupId) {
        throw new BadRequestException(
          'Mahasiswa sudah berada di kelompok tujuan tersebut',
        );
      }

      const targetGroup = await txEm.findOne(
        Group,
        { id: targetGroupId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );

      if (!targetGroup) {
        throw new NotFoundException('Kelompok tujuan tidak ditemukan');
      }

      if (targetGroup.project.id !== member.project.id) {
        throw new BadRequestException(
          'Kelompok tujuan harus berada dalam project yang sama',
        );
      }

      const targetCount = await txEm.count(GroupMember, {
        group: targetGroup.id,
      });
      if (targetCount >= targetGroup.maxMembers) {
        throw new ConflictException('Slot kelompok tujuan sudah penuh');
      }

      const wasLeader = member.jabatan === GroupMemberRole.KETUA;
      const sourceGroupName = member.group.name;

      // Pindahkan baris keanggotaan yang sama -> mahasiswa dijamin tidak berada di 2 kelompok sekaligus
      member.group = targetGroup;
      member.jabatan =
        targetCount === 0 ? GroupMemberRole.KETUA : GroupMemberRole.ANGGOTA;
      member.joinedAt = new Date();
      await txEm.flush();

      if (wasLeader) {
        const nextSourceLeader = await txEm.findOne(
          GroupMember,
          { group: sourceGroupId },
          { orderBy: { joinedAt: 'ASC' } },
        );
        if (nextSourceLeader) {
          nextSourceLeader.jabatan = GroupMemberRole.KETUA;
          await txEm.flush();
        }
      }

      const newTargetCount = targetCount + 1;
      return {
        message: `${member.student.name} berhasil dipindahkan dari ${sourceGroupName} ke ${targetGroup.name}`,
        sourceGroupId,
        targetGroup: {
          id: targetGroup.id,
          name: targetGroup.name,
          maxMembers: targetGroup.maxMembers,
          currentMembers: newTargetCount,
          remainingSlots: Math.max(0, targetGroup.maxMembers - newTargetCount),
          isFull: newTargetCount >= targetGroup.maxMembers,
        },
        membership: {
          membershipId: member.id,
          groupId: targetGroup.id,
          jabatan: member.jabatan,
          peran: member.peran ?? null,
          joinedAt: member.joinedAt,
          student: this.sanitizeUser(member.student),
        },
      };
    });
  }

  async removeMemberManual(membershipId: string, lecturerId: string) {
    return this.em.transactional(async (txEm) => {
      const member = await txEm.findOne(
        GroupMember,
        { id: membershipId },
        { populate: ['group', 'project', 'project.lecturer', 'student'] },
      );

      if (!member) {
        throw new NotFoundException('Data anggota kelompok tidak ditemukan');
      }

      if (member.project.lecturer.id !== lecturerId) {
        throw new ForbiddenException(
          'Hanya dosen pembuat project yang dapat mengeluarkan anggota kelompok',
        );
      }

      const groupId = member.group.id;
      const groupName = member.group.name;
      const studentName = member.student.name;
      const wasLeader = member.jabatan === GroupMemberRole.KETUA;

      await txEm.nativeDelete(GroupMember, { id: member.id });

      if (wasLeader) {
        const nextLeader = await txEm.findOne(
          GroupMember,
          { group: groupId },
          { orderBy: { joinedAt: 'ASC' } },
        );
        if (nextLeader) {
          nextLeader.jabatan = GroupMemberRole.KETUA;
          await txEm.flush();
        }
      }

      return {
        message: `${studentName} berhasil dikeluarkan dari ${groupName}`,
        membershipId,
        groupId,
      };
    });
  }
}
