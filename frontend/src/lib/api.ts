import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const TOKEN_STORAGE_KEY = 'pbl-token';
export const USER_STORAGE_KEY = 'pbl-user';

export type UserRole = 'dosen' | 'mahasiswa';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  identifier: string;
  institution?: string | null;
  studyProgram?: string | null;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  identifier: string;
  institution?: string;
  studyProgram?: string;
  phone?: string;
}

export interface LoginPayload {
  identity: string;
  password: string;
}

export interface CreateCoursePayload {
  code: string;
  name: string;
  description?: string;
  sks?: number;
}

export interface CreateClassRoomPayload {
  name: string;
  academicYear?: string;
  semester?: string;
  description?: string;
  classCode?: string;
}

export interface CourseItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  sks: number;
  createdAt?: string;
}

export interface ClassRoomItem {
  id: string;
  name: string;
  academicYear: string | null;
  semester: string | null;
  classCode: string;
  description: string | null;
  isActive: boolean;
  studentCount?: number;
  totalStudents?: number;
  joinedAt?: string;
  course?: {
    id: string;
    code: string;
    name: string;
  };
  lecturer?: {
    id: string;
    name: string;
    email: string;
    identifier: string;
  };
}

export interface ClassMemberStudent {
  membershipId: string;
  status: string;
  joinedAt: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  identifier: string;
  institution?: string | null;
  studyProgram?: string | null;
}

export interface ClassMembersResponse {
  classRoom: {
    id: string;
    name: string;
    classCode: string;
    academicYear: string | null;
    semester: string | null;
    course: {
      id: string;
      code: string;
      name: string;
    };
  };
  lecturer: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    identifier: string;
  };
  totalStudents: number;
  students: ClassMemberStudent[];
}

export interface EnrollStudentsResponse {
  message: string;
  summary: {
    enrolledCount: number;
    alreadyEnrolledCount: number;
    notFoundCount: number;
  };
  enrolled: Array<{ id: string; name: string; identifier: string }>;
  alreadyEnrolled: string[];
  notFound: string[];
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Sisipkan token JWT otomatis pada setiap request jika tersedia
apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return config;
});

export function getApiErrorMessage(err: unknown, fallback = 'Terjadi kesalahan pada server.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string | string[] } | undefined;
    if (err.response?.status === 401 || data?.message === 'Unauthorized') {
      return 'Sesi Anda tidak valid atau telah berakhir. Silakan klik Keluar lalu masuk kembali.';
    }
    if (Array.isArray(data?.message)) {
      return data.message.join(', ');
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (err.code === 'ERR_NETWORK') {
      return 'Tidak dapat terhubung ke server Backend (http://localhost:3000/api). Pastikan Backend menyala.';
    }
  }
  return fallback;
}

export const authApi = {
  async register(payload: RegisterPayload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data as { message: string; user: AuthUser };
  },

  async login(payload: LoginPayload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data as { access_token: string; user: AuthUser };
  },

  async getProfile() {
    const { data } = await apiClient.get('/auth/profile');
    return data as AuthUser;
  },
};

export const coursesApi = {
  async createCourse(payload: CreateCoursePayload) {
    const { data } = await apiClient.post('/courses', payload);
    return data as { message: string; course: CourseItem };
  },

  async findMyCourses() {
    const { data } = await apiClient.get('/courses');
    return data as CourseItem[];
  },

  async updateCourse(courseId: string, payload: Partial<CreateCoursePayload>) {
    const { data } = await apiClient.patch(`/courses/${courseId}`, payload);
    return data as { message: string; course: CourseItem };
  },

  async deleteCourse(courseId: string) {
    const { data } = await apiClient.delete(`/courses/${courseId}`);
    return data as { message: string };
  },

  async createClassRoom(courseId: string, payload: CreateClassRoomPayload) {
    const { data } = await apiClient.post(`/courses/${courseId}/classes`, payload);
    return data as { message: string; classRoom?: ClassRoomItem; id?: string; classCode?: string };
  },

  async getMyClasses() {
    try {
      const { data } = await apiClient.get('/courses/classes/my-classes');
      if (Array.isArray(data)) return data as ClassRoomItem[];
      return (data?.classes ?? []) as ClassRoomItem[];
    } catch {
      let role: UserRole = 'mahasiswa';
      try {
        const rawUser = localStorage.getItem(USER_STORAGE_KEY);
        if (rawUser) {
          const parsed = JSON.parse(rawUser) as AuthUser;
          if (parsed.role === 'dosen' || parsed.role === 'mahasiswa') {
            role = parsed.role;
          }
        }
      } catch {
        // Abaikan jika gagal membaca user
      }

      if (role === 'mahasiswa') {
        const res = await coursesApi.getEnrolledClasses();
        return res.classes;
      }
      const res = await coursesApi.getTeachingClasses();
      return res.classes;
    }
  },

  async getEnrolledClasses() {
    const { data } = await apiClient.get('/courses/classes/enrolled');
    return {
      totalClasses: (data?.totalClasses ?? 0) as number,
      isEmpty: Boolean(data?.isEmpty),
      message: (data?.message ?? '') as string,
      classes: (data?.classes ?? []) as ClassRoomItem[],
    };
  },

  async getTeachingClasses() {
    try {
      const { data } = await apiClient.get('/courses/classes/teaching');
      return {
        totalClasses: (data?.totalClasses ?? 0) as number,
        isEmpty: Boolean(data?.isEmpty),
        message: (data?.message ?? '') as string,
        classes: (data?.classes ?? []) as ClassRoomItem[],
      };
    } catch {
      const courses = await coursesApi.findMyCourses();
      const mapped: ClassRoomItem[] = courses.map((course) => ({
        id: course.id,
        name: course.name,
        academicYear: '2026/2027',
        semester: 'Ganjil',
        classCode: course.code,
        description: course.description,
        isActive: true,
        totalStudents: 0,
        course: {
          id: course.id,
          code: course.code,
          name: course.name,
        },
      }));
      return {
        totalClasses: mapped.length,
        isEmpty: mapped.length === 0,
        message: '',
        classes: mapped,
      };
    }
  },

  async getClassDetail(classId: string) {
    const { data } = await apiClient.get(`/courses/classes/${classId}`);
    return data as ClassRoomItem & {
      createdAt?: string;
      joinedAt?: string | null;
      totalStudents?: number;
      course?: {
        id: string;
        code: string;
        name: string;
        description?: string | null;
        sks?: number;
      };
    };
  },

  async getClassMembers(classId: string) {
    const { data } = await apiClient.get(`/courses/classes/${classId}/members`);
    return data as ClassMembersResponse;
  },

  async enrollStudents(classId: string, identities: string[]) {
    const { data } = await apiClient.post(`/courses/classes/${classId}/enroll`, { identities });
    return data as EnrollStudentsResponse;
  },

  async joinClassByCode(classCode: string) {
    const { data } = await apiClient.post('/courses/classes/join', { classCode });
    return data as { message: string; classRoom: ClassRoomItem };
  },

  async searchStudents(query: string): Promise<{ supported: boolean; results: AuthUser[] }> {
    try {
      const { data } = await apiClient.get('/users/students', { params: { q: query } });
      const list = Array.isArray(data) ? data : (data?.students ?? data?.users ?? []);
      return { supported: true, results: list as AuthUser[] };
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        return { supported: false, results: [] };
      }
      throw err;
    }
  },
};

export type ProjectStatus = 'draft' | 'active' | 'completed' | 'archived';

export interface ProjectConfig {
  rubric?: Record<string, unknown>[];
  peerAssessment?: Record<string, unknown>;
  assessmentProject?: Record<string, unknown>[];
  variables?: Record<string, unknown>;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string | null;
  inviteCode: string;
  status: ProjectStatus;
  config: ProjectConfig;
  createdAt?: string;
  updatedAt?: string;
  course?: {
    id: string;
    code: string;
    name: string;
  };
  classRoom?: {
    id: string;
    name: string;
    classCode: string;
  } | null;
}

export interface ProjectTemplateItem {
  id: string;
  name: string;
  description: string | null;
  config: ProjectConfig;
  createdAt?: string;
  updatedAt?: string;
  course?: {
    id: string;
    code: string;
    name: string;
  } | null;
}

export interface CreateProjectPayload {
  courseId: string;
  classRoomId?: string;
  title: string;
  description?: string;
  config?: ProjectConfig;
  status?: ProjectStatus;
  saveAsTemplate?: boolean;
  templateName?: string;
  templateDescription?: string;
}

export interface CreateProjectFromTemplatePayload {
  courseId?: string;
  classRoomId?: string;
  title?: string;
  description?: string;
  status?: ProjectStatus;
  configOverrides?: ProjectConfig;
}

export interface UpdateProjectPayload {
  title?: string;
  description?: string;
  status?: ProjectStatus;
  config?: ProjectConfig;
}

export const projectsApi = {
  async createProject(payload: CreateProjectPayload) {
    const { data } = await apiClient.post('/projects', payload);
    return data as {
      message: string;
      project: ProjectItem;
      template?: ProjectTemplateItem;
    };
  },

  async getProjects() {
    const { data } = await apiClient.get('/projects');
    return (Array.isArray(data) ? data : (data?.projects ?? [])) as ProjectItem[];
  },

  async getProjectById(id: string) {
    const { data } = await apiClient.get(`/projects/${id}`);
    return data as ProjectItem;
  },

  async updateProject(id: string, payload: UpdateProjectPayload) {
    const { data } = await apiClient.patch(`/projects/${id}`, payload);
    return data as { message: string; project: ProjectItem };
  },

  async deleteProject(id: string) {
    const { data } = await apiClient.delete(`/projects/${id}`);
    return data as { message: string };
  },

  async getTemplates() {
    const { data } = await apiClient.get('/projects/templates');
    return (Array.isArray(data) ? data : (data?.templates ?? [])) as ProjectTemplateItem[];
  },

  async getTemplateById(templateId: string) {
    const { data } = await apiClient.get(`/projects/templates/${templateId}`);
    return data as ProjectTemplateItem;
  },

  async createFromTemplate(templateId: string, payload: CreateProjectFromTemplatePayload) {
    const { data } = await apiClient.post(`/projects/from-template/${templateId}`, payload);
    return data as { message: string; project: ProjectItem };
  },
};

export interface GroupMemberItem {
  no: number;
  membershipId: string;
  jabatan: 'ketua' | 'anggota';
  peran: string | null;
  joinedAt: string;
  student: {
    id: string;
    name: string;
    email: string;
    identifier: string;
    studyProgram?: string | null;
    foto?: string | null;
  };
}

export interface GroupItem {
  id: string;
  name: string;
  maxMembers: number;
  currentMembers: number;
  remainingSlots: number;
  isFull: boolean;
  members: GroupMemberItem[];
}

export interface ProjectGroupsResponse {
  message?: string;
  projectId: string;
  projectTitle: string;
  allowStudentGroupEdit: boolean;
  totalGroups: number;
  totalAssignedStudents: number;
  groups: GroupItem[];
}

export interface RandomizeGroupsPayload {
  groupCount?: number;
  maxMembers?: number;
  classRoomId?: string;
}

export interface SetStudentGroupAccessPayload {
  allowStudentGroupEdit: boolean;
}

export interface CreateGroupSlotsPayload {
  groupCount: number;
  maxMembers: number;
  classRoomId?: string;
  allowStudentGroupEdit?: boolean;
}

export interface JoinGroupPayload {
  peran?: string;
}

export interface UpdateGroupMemberPayload {
  jabatan?: 'ketua' | 'anggota';
  peran?: string;
}

export const groupsApi = {
  async getProjectGroups(projectId: string) {
    const { data } = await apiClient.get(`/groups/projects/${projectId}`);
    return data as ProjectGroupsResponse;
  },

  async randomizeGroups(projectId: string, payload: RandomizeGroupsPayload) {
    const { data } = await apiClient.post(`/groups/projects/${projectId}/randomize`, payload);
    return data as ProjectGroupsResponse;
  },

  async setStudentGroupAccess(projectId: string, payload: SetStudentGroupAccessPayload) {
    const { data } = await apiClient.patch(`/groups/projects/${projectId}/student-access`, payload);
    return data as { message: string; projectId: string; allowStudentGroupEdit: boolean };
  },

  async createGroupSlots(projectId: string, payload: CreateGroupSlotsPayload) {
    const { data } = await apiClient.post(`/groups/projects/${projectId}/slots`, payload);
    return data as ProjectGroupsResponse;
  },

  async joinGroupSlot(groupId: string, payload?: JoinGroupPayload) {
    const { data } = await apiClient.post(`/groups/${groupId}/join`, payload ?? {});
    return data as { message: string; groupId: string; membershipId?: string };
  },

  async leaveGroup(groupId: string) {
    const { data } = await apiClient.delete(`/groups/${groupId}/leave`);
    return data as { message: string };
  },

  async updateGroupMember(membershipId: string, payload: UpdateGroupMemberPayload) {
    const { data } = await apiClient.patch(`/groups/members/${membershipId}`, payload);
    return data as { message: string; member?: GroupMemberItem };
  },

  async deleteGroupMember(membershipId: string) {
    const { data } = await apiClient.delete(`/groups/members/${membershipId}`);
    return data as { message: string };
  },

  async addGroupMember(
    groupId: string,
    payload: { studentId: string; jabatan?: 'ketua' | 'anggota'; peran?: string },
  ) {
    const { data } = await apiClient.post(`/groups/${groupId}/members`, payload);
    return data as { message?: string; member?: GroupMemberItem };
  },

  async updateGroup(groupId: string, payload: { name: string }) {
    const { data } = await apiClient.patch(`/groups/${groupId}`, payload);
    return data as { message?: string; group?: GroupItem };
  },

  async deleteGroup(groupId: string) {
    const { data } = await apiClient.delete(`/groups/${groupId}`);
    return data as { message: string };
  },
};
