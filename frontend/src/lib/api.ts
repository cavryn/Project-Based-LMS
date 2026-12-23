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
