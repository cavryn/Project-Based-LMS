import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  coursesApi,
  getApiErrorMessage,
  projectsApi,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  type AuthUser,
  type ClassMembersResponse,
  type ClassRoomItem,
  type ProjectItem,
} from '../lib/api';

interface PeoplePageProps {
  onNavigate: (page: string) => void;
  onLogout?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeRole: 'dosen' | 'mahasiswa';
  currentUser?: string;
  initialClassId?: string;
}

function getInitials(fullName: string): string {
  const parts = fullName
    .replace(/\b(Dr|Ir|Prof|M\.Kom|S\.Kom|S\.T|M\.T)\.?/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const PeoplePage: React.FC<PeoplePageProps> = ({
  onNavigate,
  onLogout,
  theme,
  onToggleTheme,
  activeRole,
  currentUser = 'Pengguna GARAP',
  initialClassId,
}) => {
  const isDark = theme === 'dark';
  const isDosen = activeRole === 'dosen';

  const [courseMenuOpen, setCourseMenuOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'materi' | 'assesment' | 'people' | 'project'>('people');

  const [classes, setClasses] = useState<ClassRoomItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [membersData, setMembersData] = useState<ClassMembersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [courseProjects, setCourseProjects] = useState<ProjectItem[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);

  // State form dosen: search bar & hasil pencarian mahasiswa (identities)
  const [showEnrollBox, setShowEnrollBox] = useState(false);
  const [identitiesInput, setIdentitiesInput] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; identifier: string; email: string; isLocalFallback?: boolean }>>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIdentities, setSelectedIdentities] = useState<string[]>([]);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // State form mahasiswa: gabung kelas via kode kelas (classCode)
  const [showJoinBox, setShowJoinBox] = useState(false);
  const [classCodeInput, setClassCodeInput] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const savedUser: AuthUser | null = (() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  })();

  const loadMembers = useCallback(async (classId: string) => {
    if (!classId) return;
    setIsLoading(true);
    try {
      const res = await coursesApi.getClassMembers(classId);
      setMembersData(res);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal memuat daftar peserta kelas.'),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMyClasses = useCallback(
    async (preferClassId?: string) => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) return;

      setIsLoading(true);
      try {
        const rawList = await coursesApi.getMyClasses();
        const list = Array.isArray(rawList) ? rawList : [];
        setClasses(list);
        if (list.length > 0) {
          const targetId =
            preferClassId && list.some((c) => c.id === preferClassId) ? preferClassId : list[0].id;
          setSelectedClassId(targetId);
          await loadMembers(targetId);
        } else {
          setSelectedClassId('');
          setMembersData(null);
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          message: getApiErrorMessage(err, 'Gagal memuat daftar kelas.'),
        });
      } finally {
        setIsLoading(false);
      }
    },
    [loadMembers],
  );

  useEffect(() => {
    loadMyClasses(initialClassId);
  }, [loadMyClasses, initialClassId]);

  useEffect(() => {
    if (activeTab !== 'project') return;
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    setIsLoadingProjects(true);
    projectsApi
      .getProjects()
      .then((list) => {
        const courseId = membersData?.classRoom?.course?.id;
        const filtered = courseId
          ? list.filter((p) => p.course?.id === courseId || p.classRoom?.id === selectedClassId)
          : list;
        setCourseProjects(filtered);
      })
      .catch(() => {
        setCourseProjects([]);
      })
      .finally(() => {
        setIsLoadingProjects(false);
      });
  }, [activeTab, membersData, selectedClassId]);

  const handleSelectClass = async (classId: string) => {
    setSelectedClassId(classId);
    setFeedback(null);
    await loadMembers(classId);
  };

  const handleSearchStudent = async () => {
    const query = identitiesInput.trim();
    if (!query) {
      setFeedback({
        type: 'error',
        message: 'Masukkan NIM atau email mahasiswa yang ingin dicari.',
      });
      return;
    }

    setIsSearching(true);
    setHasSearched(false);
    setFeedback(null);

    try {
      const res = await coursesApi.searchStudents(query);
      if (res.supported) {
        setSearchResults(
          res.results.map((u) => ({
            id: u.id,
            name: u.name,
            identifier: u.identifier,
            email: u.email,
          })),
        );
      } else {
        setSearchResults([]);
      }
      setHasSearched(true);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal mencari data mahasiswa.'),
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (identityValue: string) => {
    setSelectedIdentities((prev) => Array.from(new Set([...prev, identityValue])));
    setIdentitiesInput('');
    setSearchResults([]);
    setHasSearched(false);
    setFeedback(null);
  };

  const handleRemoveIdentityTag = (item: string) => {
    setSelectedIdentities((prev) => prev.filter((id) => id !== item));
  };

  // Handler Dosen: daftarkan mahasiswa lewat variabel identities[]
  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      setFeedback({ type: 'error', message: 'Pilih kelas terlebih dahulu.' });
      return;
    }

    const typedItems = identitiesInput
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const identities = Array.from(new Set([...selectedIdentities, ...typedItems]));

    if (identities.length === 0) {
      setFeedback({
        type: 'error',
        message: 'Cari atau masukkan minimal 1 NIM atau email mahasiswa yang sudah registrasi.',
      });
      return;
    }

    setIsEnrolling(true);
    setFeedback(null);

    try {
      const res = await coursesApi.enrollStudents(selectedClassId, identities);
      const { enrolledCount, alreadyEnrolledCount, notFoundCount } = res.summary;
      const details = [
        `${enrolledCount} berhasil didaftarkan`,
        alreadyEnrolledCount > 0 ? `${alreadyEnrolledCount} sudah terdaftar` : null,
        notFoundCount > 0 ? `${notFoundCount} tidak ditemukan (${res.notFound.join(', ')})` : null,
      ]
        .filter(Boolean)
        .join(' · ');

      setFeedback({
        type: notFoundCount > 0 && enrolledCount === 0 ? 'error' : 'success',
        message: details,
      });

      if (enrolledCount > 0) {
        setIdentitiesInput('');
        setSelectedIdentities([]);
        await loadMembers(selectedClassId);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal mendaftarkan mahasiswa.'),
      });
    } finally {
      setIsEnrolling(false);
    }
  };

  // Handler Mahasiswa: gabung kelas lewat variabel classCode
  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = classCodeInput.trim().toUpperCase();
    if (!trimmedCode) {
      setJoinError('Masukkan kode kelas dari dosen terlebih dahulu.');
      return;
    }

    setIsJoining(true);
    setJoinError('');

    try {
      const res = await coursesApi.joinClassByCode(trimmedCode);
      setFeedback({
        type: 'success',
        message: `${res.message}: ${res.classRoom.course?.name ?? ''} (${res.classRoom.name})`,
      });
      setClassCodeInput('');
      setJoinError('');
      setShowJoinBox(false);
      await loadMyClasses(res.classRoom.id);
    } catch (err) {
      setJoinError(getApiErrorMessage(err, 'Gagal bergabung ke kelas.'));
    } finally {
      setIsJoining(false);
    }
  };

  const activeClassRoom = membersData?.classRoom;
  const courseCode = activeClassRoom?.course?.code ?? 'IF13PP13';
  const courseName = activeClassRoom?.course?.name ?? 'Proyek Perangkat Lunak';
  const semesterLabel = activeClassRoom
    ? `SEMESTER ${(activeClassRoom.semester ?? 'Ganjil').toUpperCase()} ${activeClassRoom.academicYear ?? '2026/2027'}`
    : 'SEMESTER GANJIL 2026';

  const lecturerName = membersData?.lecturer?.name ?? 'Belum ada data dosen';
  const lecturerIdentifier = membersData?.lecturer?.identifier ?? '-';
  const students = membersData?.students ?? [];
  const totalStudents = membersData?.totalStudents ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
      {/* Header utama */}
      <header className="sticky top-0 z-20 bg-light-header dark:bg-dark-header border-b-[3px] border-light-line dark:border-dark-line">
        <div className="w-full px-unit-4 lg:px-unit-6 py-unit-3 flex items-center justify-between gap-unit-4">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-unit-3 min-w-0 text-left bg-transparent border-none cursor-pointer p-0 text-inherit"
          >
            <span
              className="nb-shadow-sm w-10 h-10 shrink-0 grid place-items-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[3px] border-light-line dark:border-dark-line rounded font-headline text-label-md"
              aria-hidden="true"
            >
              GR
            </span>
            <div className="min-w-0">
              <div className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
                GARAP · IF13PP13
              </div>
              <div className="font-mono text-mono-sm text-light-on-surface/80 dark:text-dark-muted truncate">
                Capstone Project · Semester Ganjil 2026
              </div>
            </div>
          </button>

          <div className="flex items-center gap-unit-3 shrink-0">
            <span className="hidden sm:inline-flex px-unit-3 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-mono text-label-sm uppercase">
              {isDosen ? 'DOSEN' : 'MAHASISWA'}
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label="Ganti mode terang dan malam"
              className="inline-flex items-center gap-unit-2 min-h-11 px-unit-2 cursor-pointer focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus rounded"
            >
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                {isDark ? 'Malam' : 'Terang'}
              </span>
              <span className="nb-shadow-sm flex items-center p-unit-1 w-14 h-8 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-primary transition-colors duration-switch-slide">
                <span
                  className="w-5 h-5 border-[2px] border-light-line dark:border-dark-line rounded-xs bg-light-surface dark:bg-dark-surface grid place-items-center transition-transform duration-switch-slide"
                  style={{ transform: isDark ? 'translateX(22px)' : 'translateX(0)' }}
                >
                  <svg
                    className="w-3 h-3 text-light-on-surface dark:text-dark-on-surface"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="square"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2" />
                  </svg>
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Layout dua kolom: sidebar menu dan konten utama */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar navigasi sesuai peran */}
        <aside className="w-full lg:w-[250px] shrink-0 bg-light-header dark:bg-dark-header border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-light-line dark:border-dark-line p-unit-4 flex flex-col justify-between gap-unit-6">
          <div className="flex flex-col gap-unit-3">
            <span className="font-mono text-label-sm uppercase text-light-on-surface/80 dark:text-dark-muted px-unit-2">
              {isDosen ? 'Menu Dosen' : 'Menu Mahasiswa'}
            </span>

            <nav aria-label="Menu navigasi kelas" className="flex flex-col gap-unit-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-unit-3 px-unit-3 py-unit-2 rounded font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 bg-transparent border-none cursor-pointer text-left"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V21h14V9.5" />
                </svg>
                <span>Dashboard</span>
              </button>

              {!isDosen && (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="flex items-center justify-between gap-unit-2 px-unit-3 py-unit-2 rounded font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 bg-transparent border-none cursor-pointer text-left"
                >
                  <span className="flex items-center gap-unit-3">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7H3V5h11" />
                    </svg>
                    <span>To-Do</span>
                  </span>
                  <span className="px-2 py-0.5 border-[2px] border-light-line dark:border-dark-line rounded-xs bg-warn text-on-warn font-mono text-mono-sm font-bold">
                    {classes.length}
                  </span>
                </button>
              )}

              <div className="flex flex-col gap-unit-1">
                <button
                  type="button"
                  onClick={() => setCourseMenuOpen((prev) => !prev)}
                  className="nb-shadow-sm flex items-center justify-between gap-unit-2 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                >
                  <span className="flex items-center gap-unit-2">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                    <span>Mata Kuliah</span>
                  </span>
                  <svg
                    className={`w-4 h-4 transition-transform ${courseMenuOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {courseMenuOpen && (
                  <div className="pl-unit-2 pr-unit-1 py-unit-1 flex flex-col gap-unit-1">
                    {classes.length === 0 ? (
                      <span className="px-unit-3 py-unit-2 font-body text-body-sm text-light-on-surface/80 dark:text-dark-muted">
                        Belum ada kelas aktif
                      </span>
                    ) : (
                      classes.map((cls) => {
                        const isSelected = cls.id === selectedClassId;
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => handleSelectClass(cls.id)}
                            className={`px-unit-3 py-unit-2 rounded text-left font-body text-body-sm cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-light-primary-soft dark:bg-dark-surface border-[2px] border-light-line dark:border-dark-line font-bold'
                                : 'bg-transparent border-none hover:bg-light-surface/50 dark:hover:bg-dark-surface/50'
                            }`}
                          >
                            <div className="truncate">{cls.course?.name ?? cls.name}</div>
                            <div className="font-mono text-mono-sm text-light-muted dark:text-dark-muted truncate">
                              {cls.name} · {cls.classCode}
                            </div>
                          </button>
                        );
                      })
                    )}

                    {isDosen ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('tambah-mata-kuliah')}
                        className="mt-unit-1 flex items-center px-unit-3 py-unit-2 border-[2px] border-transparent hover:border-light-line dark:hover:border-dark-line rounded-sm text-light-primary-text dark:text-dark-primary-text hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 font-mono text-mono-sm font-bold text-left bg-transparent cursor-pointer"
                      >
                        + Tambah Mata Kuliah
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setFeedback(null);
                          setJoinError('');
                          setShowJoinBox(true);
                        }}
                        className="nb-btn mt-unit-1 self-start inline-flex items-center gap-unit-1.5 px-unit-3 py-unit-1.5 border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface dark:hover:text-dark-on-primary font-label text-label-sm cursor-pointer"
                      >
                        <span>+ Gabung Kelas</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('project')}
                title={isDosen ? 'Kelola Project & Kelompok' : 'Pilih Kelompok Project'}
                className="flex items-center gap-unit-3 px-unit-3 py-unit-2 rounded font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 bg-transparent border-none cursor-pointer text-left"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                  <path d="M4 21V4" />
                  <path d="M4 4h12l-2 4 2 4H4" />
                </svg>
                <span>Project</span>
              </button>
            </nav>
          </div>

          <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line flex flex-col gap-unit-2">
            <div className="nb-shadow-sm w-full bg-light-surface dark:bg-dark-surface border-[2px] border-light-line dark:border-dark-line rounded px-unit-3 py-unit-2 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface break-words">
              {savedUser
                ? `${savedUser.name} · ${isDosen ? 'NIP/NUPTK' : 'NIM'} ${savedUser.identifier}`
                : currentUser}
            </div>
            <button
              type="button"
              onClick={() => {
                if (onLogout) {
                  onLogout();
                } else {
                  try {
                    localStorage.removeItem(TOKEN_STORAGE_KEY);
                    localStorage.removeItem(USER_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                  onNavigate('login');
                }
              }}
              className="nb-btn w-full min-h-10 px-unit-3 py-unit-2 border-[2px] border-light-line dark:border-dark-line rounded bg-light-danger dark:bg-dark-danger text-light-on-danger dark:text-dark-on-danger font-label text-label-sm cursor-pointer text-center"
            >
              Keluar
            </button>
          </div>
        </aside>

        {/* Konten utama halaman People */}
        <main className="flex-1 p-unit-6 lg:p-unit-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[960px] mx-auto flex flex-col gap-unit-6"
          >
            {/* Identitas mata kuliah & kelas aktif */}
            <div className="flex flex-col gap-unit-2">
              <div className="flex flex-wrap items-center gap-unit-3">
                <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-mono text-label-sm uppercase">
                  {courseCode}
                </span>
                <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted uppercase">
                  {semesterLabel}
                </span>
              </div>

              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                {courseName}
              </h1>

              <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                {isDosen
                  ? `${totalStudents} Mahasiswa · ${activeClassRoom?.name ?? 'Belum ada kelas'} · Kode Kelas: ${activeClassRoom?.classCode ?? '-'}`
                  : `Dosen Pengampu: ${lecturerName} · ${activeClassRoom?.name ?? 'Belum bergabung ke kelas'}`}
              </p>
            </div>

            {/* Tab navigasi mata kuliah */}
            <div className="flex flex-wrap items-center gap-unit-2 pb-unit-4 border-b-[3px] border-light-line dark:border-dark-line">
              {(['materi', 'assesment', 'people', 'project'] as const).map((tab) => {
                const labels = {
                  materi: 'Materi',
                  assesment: 'Assesment',
                  people: 'People',
                  project: 'Project',
                };
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded font-label text-label-md cursor-pointer ${
                      isActive
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {labels[tab]}
                  </button>
                );
              })}
            </div>

            {/* Umpan balik aksi */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  key={feedback.message}
                  initial={{ opacity: 0, scale: 0.97, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  role="status"
                  aria-live="polite"
                  className={`p-unit-3 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-sm font-bold ${
                    feedback.type === 'error'
                      ? 'bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger'
                      : 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-primary-text dark:text-dark-primary-text'
                  }`}
                >
                  {feedback.message}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Kartu utama Peserta & Pengajar (Tab People) */}
            {activeTab === 'people' ? (
              <div className="nb-shadow-lg bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 lg:p-unit-8 flex flex-col gap-unit-6">
                {/* Header card Peserta & Pengajar (Dosen punya tombol + Tambah Mahasiswa) */}
                {isDosen && (
                  <div className="flex flex-wrap items-start justify-between gap-unit-4">
                    <div className="flex flex-col gap-unit-1">
                      <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                        Peserta &amp; Pengajar
                      </h2>
                      <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                        Daftar dosen pengampu dan {totalStudents} mahasiswa peserta mata kuliah
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowEnrollBox((prev) => !prev)}
                      className="nb-btn inline-flex items-center justify-center min-h-11 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                    >
                      + Tambah Mahasiswa
                    </button>
                  </div>
                )}

                {/* Form Dosen: Daftarkan mahasiswa lewat variabel identities */}
                <AnimatePresence>
                  {isDosen && showEnrollBox && (
                    <motion.form
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      onSubmit={handleEnrollSubmit}
                      className="p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded bg-light-bg dark:bg-dark-surface-2 flex flex-col gap-unit-3"
                    >
                      <div className="flex flex-col gap-unit-1">
                        <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                          Cari &amp; Daftarkan Mahasiswa (identities)
                        </span>
                        <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                          Cari mahasiswa yang sudah mendaftar akun berdasarkan NIM atau email, lalu tambahkan ke kelas ini.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch gap-unit-2">
                        <div className="relative flex-1 flex items-center">
                          <svg
                            className="w-4 h-4 absolute left-3 text-light-muted dark:text-dark-muted pointer-events-none"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="square"
                            aria-hidden="true"
                          >
                            <circle cx="11" cy="11" r="7" />
                            <path d="M21 21l-4.35-4.35" />
                          </svg>
                          <input
                            type="search"
                            value={identitiesInput}
                            onChange={(e) => {
                              const val = e.target.value;
                              setIdentitiesInput(val);
                              if (!val.trim()) {
                                setSearchResults([]);
                                setHasSearched(false);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && identitiesInput.trim()) {
                                e.preventDefault();
                                handleSearchStudent();
                              }
                            }}
                            placeholder="Cari NIM atau email mahasiswa terdaftar (mis. 001202601)"
                            className="nb-shadow-sm w-full min-h-11 pl-10 pr-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-primary-soft text-light-on-surface dark:text-dark-on-primary-soft font-mono text-mono-sm focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus focus-visible:outline-offset-2"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSearchStudent}
                          disabled={isSearching}
                          className="nb-btn min-h-11 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface dark:hover:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                        >
                          {isSearching ? 'Mencari...' : 'Cari'}
                        </button>
                      </div>

                      {hasSearched && (
                        <div className="p-unit-3 border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface flex flex-col gap-unit-2">
                          <span className="font-mono text-label-sm uppercase text-light-muted dark:text-dark-muted">
                            Hasil Pencarian
                          </span>
                          {searchResults.length === 0 ? (
                            <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                              Mahasiswa belum terdaftar atau tidak ditemukan. Pastikan mahasiswa sudah melakukan registrasi akun.
                            </p>
                          ) : (
                            <div className="flex flex-col gap-unit-2">
                              {searchResults.map((item) => {
                                const alreadyQueued = selectedIdentities.includes(item.identifier);
                                return (
                                  <div
                                    key={item.id}
                                    className="p-unit-2 border-[2px] border-light-line dark:border-dark-line rounded bg-light-bg dark:bg-dark-surface-2 flex items-center justify-between gap-unit-3"
                                  >
                                    <div className="min-w-0">
                                      <div className="font-label text-label-md truncate">{item.name}</div>
                                      <div className="font-mono text-mono-sm text-light-muted dark:text-dark-muted truncate">
                                        {item.identifier} · {item.email}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      disabled={alreadyQueued}
                                      onClick={() => handleSelectSearchResult(item.identifier)}
                                      className="nb-btn shrink-0 min-h-9 px-unit-3 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
                                    >
                                      {alreadyQueued ? 'Dipilih' : '+ Tambahkan'}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {selectedIdentities.length > 0 && (
                        <div className="flex flex-wrap items-center gap-unit-2">
                          {selectedIdentities.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center gap-unit-2 px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-mono text-mono-sm"
                            >
                              <span>{item}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveIdentityTag(item)}
                                aria-label={`Hapus ${item}`}
                                className="font-bold text-light-danger dark:text-dark-danger bg-transparent border-none cursor-pointer p-0 leading-none"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-end gap-unit-2">
                        <button
                          type="button"
                          onClick={() => setShowEnrollBox(false)}
                          className="nb-btn min-h-10 px-unit-4 py-unit-1 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface font-label text-label-md cursor-pointer"
                        >
                          Tutup
                        </button>
                        <button
                          type="submit"
                          disabled={isEnrolling}
                          className="nb-btn min-h-10 px-unit-4 py-unit-1 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                        >
                          {isEnrolling ? 'Mendaftarkan...' : 'Daftarkan Mahasiswa'}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Bagian Dosen Pengampu */}
                <div className="flex flex-col gap-unit-3">
                  <span className={isDosen ? 'font-mono text-label-sm uppercase text-light-muted dark:text-dark-muted' : 'font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface'}>
                    {isDosen ? 'Dosen Pengampu' : 'Dosen Pengampu'}
                  </span>

                  <div className="p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded bg-light-bg dark:bg-dark-surface-2 flex items-center justify-between gap-unit-4">
                    <div className="flex items-center gap-unit-3 min-w-0">
                      <span className="w-10 h-10 shrink-0 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-headline text-label-md">
                        {getInitials(lecturerName)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-headline text-headline-sm truncate">{lecturerName}</div>
                        <div className="font-mono text-mono-sm text-light-muted dark:text-dark-muted truncate">
                          NIP/NUPTK {lecturerIdentifier} · Koordinator Mata Kuliah
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-xs bg-light-surface dark:bg-dark-surface font-mono text-label-sm uppercase">
                      DOSEN
                    </span>
                  </div>
                </div>

                {/* Bagian Mahasiswa Terdaftar */}
                <div className="flex flex-col gap-unit-3">
                  <div className="flex items-center justify-between gap-unit-3">
                    <span className={isDosen ? 'font-mono text-label-sm uppercase text-light-muted dark:text-dark-muted' : 'font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface'}>
                      Mahasiswa Terdaftar
                    </span>
                    {!isDosen && (
                      <span className="px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-xs bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">
                        {totalStudents} MAHASISWA
                      </span>
                    )}
                  </div>

                  {isLoading ? (
                    <div className="p-unit-6 border-[2px] border-dashed border-light-line dark:border-dark-line rounded font-mono text-mono-sm text-light-muted dark:text-dark-muted text-center">
                      Memuat daftar peserta kelas...
                    </div>
                  ) : students.length === 0 ? (
                    <div className="p-unit-6 border-[2px] border-dashed border-light-line dark:border-dark-line rounded font-body text-body-sm text-light-muted dark:text-dark-muted text-center">
                      {isDosen
                        ? 'Belum ada mahasiswa terdaftar di kelas ini. Klik "+ Tambah Mahasiswa" atau bagikan kode kelas.'
                        : 'Belum ada mahasiswa terdaftar atau Anda belum bergabung ke kelas.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4">
                      {students.map((student) => {
                        const isMe = savedUser?.id === student.id;
                        return (
                          <div
                            key={student.membershipId}
                            className="p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded bg-light-bg dark:bg-dark-surface-2 flex items-center justify-between gap-unit-3"
                          >
                            <div className="flex items-center gap-unit-3 min-w-0">
                              {!isDosen && (
                                <span className="w-10 h-10 shrink-0 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-headline text-label-md">
                                  {getInitials(student.name)}
                                </span>
                              )}
                              <div className="min-w-0">
                                <div className="font-headline text-headline-sm truncate">
                                  {student.name} {isMe ? '(Anda)' : ''}
                                </div>
                                <div className="font-mono text-mono-sm text-light-muted dark:text-dark-muted truncate">
                                  NIM {student.identifier} · {student.email}
                                </div>
                              </div>
                            </div>

                            {isDosen && (
                              <span
                                className={`shrink-0 px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-xs font-mono text-label-sm uppercase ${
                                  student.status === 'active'
                                    ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface'
                                    : 'bg-light-danger text-light-on-danger'
                                }`}
                              >
                                {student.status === 'active' ? 'AKTIF' : student.status}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'project' ? (
              <div className="nb-shadow-lg bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 lg:p-unit-8 flex flex-col gap-unit-6">
                <div className="flex flex-wrap items-start justify-between gap-unit-4">
                  <div className="flex flex-col gap-unit-1">
                    <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Project Mata Kuliah
                    </h2>
                    <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                      {isDosen
                        ? `Daftar project yang terhubung dengan ${courseName}`
                        : `Kelola atau pilih kelompok project untuk ${courseName}`}
                    </p>
                  </div>
                  {isDosen && (
                    <button
                      type="button"
                      onClick={() => onNavigate('project')}
                      className="nb-btn inline-flex items-center justify-center min-h-11 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                    >
                      Kelola Project →
                    </button>
                  )}
                </div>

                {isLoadingProjects ? (
                  <div className="p-unit-6 text-center font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                    Memuat daftar project mata kuliah...
                  </div>
                ) : courseProjects.length === 0 ? (
                  <div className="border-[2px] border-dashed border-light-line dark:border-dark-line rounded p-unit-6 text-center font-body text-body-sm text-light-muted dark:text-dark-muted">
                    {isDosen ? (
                      <>
                        Belum ada project untuk mata kuliah ini. Klik{' '}
                        <strong>Kelola Project →</strong> untuk membuat project baru.
                      </>
                    ) : (
                      'Belum ada project untuk mata kuliah ini.'
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4 items-stretch">
                    {courseProjects.map((project) => (
                      <article
                        key={project.id}
                        onClick={() => {
                          try {
                            if (isDosen) {
                              localStorage.setItem('pbl-open-lecturer-project-detail', project.id);
                            } else {
                              localStorage.setItem('pbl-last-student-project-id', project.id);
                              localStorage.setItem('pbl-open-student-project-detail', project.id);
                            }
                          } catch {
                            // ignore
                          }
                          onNavigate('project');
                        }}
                        className="nb-card bg-light-surface dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col justify-between gap-unit-4 h-full cursor-pointer"
                      >
                        <div className="flex flex-col gap-unit-2">
                          <div className="flex items-center justify-between gap-unit-2">
                            <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">
                              {project.course?.code ?? courseCode}
                            </span>
                            <span className="font-mono text-mono-sm uppercase text-light-muted dark:text-dark-muted">
                              {project.status}
                            </span>
                          </div>
                          {(project.course?.name || courseName) && (
                            <span className="self-start inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-warn text-on-warn font-mono text-label-sm uppercase truncate max-w-full">
                              {project.course?.name ?? courseName}
                            </span>
                          )}
                          <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                            {project.title}
                          </h3>
                          {project.description && (
                            <p className="font-body text-body-sm text-light-muted dark:text-dark-muted line-clamp-2">
                              {project.description}
                            </p>
                          )}
                        </div>
                        <div className="pt-unit-3 border-t-[2px] border-light-line/20 dark:border-dark-line/40 flex items-center justify-between gap-unit-2">
                          <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                            Kode: {project.inviteCode}
                          </span>
                          <span className="font-label text-label-sm text-light-primary-text dark:text-dark-primary-text">
                            {isDosen ? 'Kelola Kelompok →' : 'Lihat Kelompok →'}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="nb-shadow-lg bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-8 text-center font-body text-body-md text-light-muted dark:text-dark-muted">
                Tab <strong className="uppercase">{activeTab}</strong> akan tersedia pada pengembangan sprint berikutnya.
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {/* Popup Modal Mahasiswa: Gabung Kelas lewat Kode Kelas (classCode) */}
      <AnimatePresence>
        {!isDosen && showJoinBox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-unit-4"
            onClick={() => setShowJoinBox(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleJoinByCode}
              onClick={(e) => e.stopPropagation()}
              className="nb-shadow-lg w-full max-w-[460px] bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4"
            >
              <div className="flex items-start justify-between gap-unit-3">
                <div className="flex flex-col gap-unit-1">
                  <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                    Gabung Kelas
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Masukkan Kode Kelas
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJoinBox(false)}
                  aria-label="Tutup popup gabung kelas"
                  className="nb-btn w-9 h-9 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-headline text-label-md cursor-pointer"
                >
                  ×
                </button>
              </div>

              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                Masukkan kode kelas yang dibagikan dosen pengampu untuk bergabung ke mata kuliah.
              </p>

              <AnimatePresence>
                {joinError && (
                  <motion.div
                    key={joinError}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    role="alert"
                    className="p-unit-3 border-[2px] border-light-line dark:border-dark-line rounded bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger font-body text-body-sm font-bold"
                  >
                    {joinError}
                  </motion.div>
                )}
              </AnimatePresence>

              <input
                type="text"
                autoFocus
                value={classCodeInput}
                onChange={(e) => {
                  setClassCodeInput(e.target.value);
                  if (joinError) setJoinError('');
                }}
                placeholder="Contoh: IF6767-LXWT"
                className="nb-shadow-sm w-full min-h-12 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-mono-md focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus focus-visible:outline-offset-2"
              />

              <div className="flex items-center justify-end gap-unit-2 pt-unit-1">
                <button
                  type="button"
                  onClick={() => setShowJoinBox(false)}
                  className="nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isJoining}
                  className="nb-btn min-h-10 px-unit-5 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  {isJoining ? 'Memproses...' : 'Gabung Kelas'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
