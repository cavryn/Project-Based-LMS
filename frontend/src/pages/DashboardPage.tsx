import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  coursesApi,
  getApiErrorMessage,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  type AuthUser,
  type ClassRoomItem,
} from '../lib/api';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
  onSelectClass: (classId: string) => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeRole: 'dosen' | 'mahasiswa';
  currentUser: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onSelectClass,
  onLogout,
  theme,
  onToggleTheme,
  activeRole,
  currentUser,
}) => {
  const isDark = theme === 'dark';
  const isDosen = activeRole === 'dosen';

  const [courseMenuOpen, setCourseMenuOpen] = useState(true);
  const [classes, setClasses] = useState<ClassRoomItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // State popup gabung kelas untuk mahasiswa (classCode)
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [classCodeInput, setClassCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // State menu titik tiga & edit/hapus mata kuliah untuk dosen
  const [openMenuClassId, setOpenMenuClassId] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<{
    courseId: string;
    code: string;
    name: string;
  } | null>(null);
  const [editCourseCode, setEditCourseCode] = useState('');
  const [editCourseName, setEditCourseName] = useState('');
  const [editCourseError, setEditCourseError] = useState('');
  const [isSavingCourse, setIsSavingCourse] = useState(false);
  const [confirmDeleteCourse, setConfirmDeleteCourse] = useState<{
    courseId: string;
    title: string;
  } | null>(null);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);

  const savedUser: AuthUser | null = (() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  })();

  const displayName = savedUser?.name || currentUser;
  const displayMeta = savedUser
    ? `${savedUser.name} · ${isDosen ? 'NIP/NUPTK' : 'NIM'} ${savedUser.identifier}`
    : currentUser;

  const loadClasses = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = isDosen
        ? await coursesApi.getTeachingClasses()
        : await coursesApi.getEnrolledClasses();
      setClasses(Array.isArray(res.classes) ? res.classes : []);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Gagal memuat daftar kelas.');
      setErrorMsg(
        msg.includes('Sesi Anda tidak valid') || msg === 'Unauthorized'
          ? 'Belum buat kelas'
          : msg
      );
    } finally {
      setIsLoading(false);
    }
  }, [isDosen]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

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
      await coursesApi.joinClassByCode(trimmedCode);
      setClassCodeInput('');
      setJoinError('');
      setShowJoinModal(false);
      await loadClasses();
    } catch (err) {
      setJoinError(getApiErrorMessage(err, 'Gagal bergabung ke kelas.'));
    } finally {
      setIsJoining(false);
    }
  };

  const handleOpenEditCourse = (cls: ClassRoomItem) => {
    setOpenMenuClassId(null);
    const courseId = cls.course?.id || cls.id;
    setEditingCourse({
      courseId,
      code: cls.course?.code ?? cls.classCode,
      name: cls.course?.name ?? cls.name,
    });
    setEditCourseCode(cls.course?.code ?? '');
    setEditCourseName(cls.course?.name ?? cls.name);
    setEditCourseError('');
  };

  const handleSaveEditCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const trimmedCode = editCourseCode.trim().toUpperCase();
    const trimmedName = editCourseName.trim();
    if (!trimmedCode || !trimmedName) {
      setEditCourseError('Kode dan nama mata kuliah wajib diisi.');
      return;
    }

    setIsSavingCourse(true);
    setEditCourseError('');
    try {
      await coursesApi.updateCourse(editingCourse.courseId, {
        code: trimmedCode,
        name: trimmedName,
      });
      setEditingCourse(null);
      await loadClasses();
    } catch (err) {
      setEditCourseError(getApiErrorMessage(err, 'Gagal memperbarui mata kuliah.'));
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleDeleteCourse = (cls: ClassRoomItem) => {
    setOpenMenuClassId(null);
    const courseId = cls.course?.id || cls.id;
    const title = cls.course?.name ?? cls.name;
    setConfirmDeleteCourse({ courseId, title });
  };

  const confirmDeleteCourseAction = async () => {
    if (!confirmDeleteCourse) return;
    setIsDeletingCourse(true);
    setErrorMsg('');
    try {
      await coursesApi.deleteCourse(confirmDeleteCourse.courseId);
      setConfirmDeleteCourse(null);
      await loadClasses();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Gagal menghapus mata kuliah.'));
      setConfirmDeleteCourse(null);
    } finally {
      setIsDeletingCourse(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
      {/* Header utama ruang kerja */}
      <header className="sticky top-0 z-20 bg-light-header dark:bg-dark-header border-b-[3px] border-light-line dark:border-dark-line">
        <div className="w-full px-unit-4 lg:px-unit-6 py-unit-3 flex items-center justify-between gap-unit-4">
          <div className="flex items-center gap-unit-3 min-w-0">
            <span
              className="nb-shadow-sm w-9 h-9 shrink-0 grid place-items-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[3px] border-light-line dark:border-dark-line rounded font-headline text-label-md"
              aria-hidden="true"
            >
              GR
            </span>
            <div className="min-w-0">
              <p className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
                GARAP · IF13PP13
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface/80 dark:text-dark-muted truncate">
                Capstone Project · Semester Ganjil 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-unit-3 shrink-0">
            <span
              role="status"
              className="hidden sm:inline-flex items-center px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-label-sm uppercase"
            >
              {isDosen ? 'Dosen' : 'Mahasiswa'}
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

            <button
              type="button"
              onClick={onLogout}
              className="nb-btn min-h-10 px-unit-3 py-unit-1 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Layout dua kolom: Sidebar & Workspace */}
      <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)]">
        {/* Sidebar navigasi sesuai peran */}
        <aside className="bg-light-header dark:bg-dark-header border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-light-line dark:border-dark-line p-unit-6 flex flex-col justify-between gap-unit-6">
          <div className="flex flex-col gap-unit-4">
            <p className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
              {isDosen ? 'Menu Dosen' : 'Menu Mahasiswa'}
            </p>

            <nav aria-label="Navigasi dashboard" className="flex flex-col gap-unit-2">
              {/* 1. Dashboard (aktif) */}
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="nb-shadow-sm flex items-center gap-unit-3 min-h-11 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-primary text-light-on-surface dark:text-dark-on-primary font-label text-label-md cursor-pointer text-left"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V21h14V9.5" />
                </svg>
                <span>Dashboard</span>
              </button>

              {/* 2. To-Do (Khusus Mahasiswa) */}
              {!isDosen && (
                <button
                  type="button"
                  onClick={() => onNavigate('people')}
                  className="flex items-center justify-between gap-unit-2 min-h-11 px-unit-3 py-unit-2 border-[3px] border-transparent hover:border-light-line dark:hover:border-dark-line rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 font-label text-label-md cursor-pointer text-left bg-transparent"
                >
                  <span className="flex items-center gap-unit-3">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7H3V5h11" />
                    </svg>
                    <span>To-Do</span>
                  </span>
                  <span className="px-unit-2 py-0.5 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-warn text-on-warn font-mono text-label-sm">
                    {classes.length}
                  </span>
                </button>
              )}

              {/* 3. Dropdown Mata Kuliah */}
              <div className="flex flex-col gap-unit-1">
                <button
                  type="button"
                  onClick={() => setCourseMenuOpen((prev) => !prev)}
                  aria-expanded={courseMenuOpen}
                  className="w-full flex items-center justify-between gap-unit-2 min-h-11 px-unit-3 py-unit-2 border-[3px] border-transparent hover:border-light-line dark:hover:border-dark-line rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 font-label text-label-md cursor-pointer text-left bg-transparent"
                >
                  <span className="flex items-center gap-unit-3">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                    <span>Mata Kuliah</span>
                  </span>
                  <svg
                    className={`w-4 h-4 shrink-0 transition-transform ${courseMenuOpen ? 'rotate-0' : '-rotate-90'}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="square"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {courseMenuOpen && (
                  <div className="pl-unit-4 flex flex-col gap-unit-1">
                    {classes.length === 0 ? (
                      <span className="px-unit-3 py-unit-2 font-body text-body-sm text-light-on-surface/80 dark:text-dark-muted">
                        Belum ada kelas
                      </span>
                    ) : (
                      classes.map((cls) => (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => onSelectClass(cls.id)}
                          className="flex items-center px-unit-3 py-unit-2 border-[2px] border-transparent hover:border-light-line dark:hover:border-dark-line rounded-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 font-body text-body-sm text-left bg-transparent cursor-pointer"
                        >
                          <span className="truncate">{cls.course?.name ?? cls.name}</span>
                        </button>
                      ))
                    )}

                    {!isDosen && (
                      <button
                        type="button"
                        onClick={() => {
                          setJoinError('');
                          setShowJoinModal(true);
                        }}
                        className="nb-btn mt-unit-1 self-start inline-flex items-center gap-unit-1.5 px-unit-3 py-unit-1.5 border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface dark:hover:text-dark-on-primary font-label text-label-sm cursor-pointer"
                      >
                        + Gabung Kelas
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 4. Project */}
              <button
                type="button"
                disabled={!isDosen}
                aria-disabled={!isDosen}
                onClick={isDosen ? () => onNavigate('project') : undefined}
                title={isDosen ? 'Kelola Project & Template' : 'Fitur Project mahasiswa belum tersedia'}
                className={
                  isDosen
                    ? 'flex items-center gap-unit-3 min-h-11 px-unit-3 py-unit-2 border-[3px] border-transparent hover:border-light-line dark:hover:border-dark-line rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 font-label text-label-md cursor-pointer text-left bg-transparent'
                    : 'flex items-center gap-unit-3 min-h-11 px-unit-3 py-unit-2 border-[3px] border-transparent rounded text-light-on-surface/60 dark:text-dark-muted font-label text-label-md cursor-not-allowed opacity-60 text-left bg-transparent'
                }
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                  <path d="M4 22v-7" />
                </svg>
                <span>Project</span>
              </button>
            </nav>
          </div>

          <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line">
            <p className="font-mono text-mono-sm text-light-on-surface dark:text-dark-muted break-words">
              {displayMeta}
            </p>
          </div>
        </aside>

        {/* Konten Utama Dashboard */}
        <main id="home" className="p-unit-6 lg:p-unit-8 flex flex-col gap-unit-8">
          {/* Page Header */}
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-unit-4">
            <div className="flex flex-col gap-unit-2">
              <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                {isDosen ? 'Dashboard Dosen' : 'Dashboard Mahasiswa'}
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Selamat datang, {displayName}
              </h1>
              <p className="font-body text-body-md text-light-muted dark:text-dark-muted max-w-prose">
                {isDosen
                  ? 'Pantau tugas penilaian yang perlu diselesaikan, progres milestone kelompok, serta status mata kuliah yang Anda ampu.'
                  : 'Lihat daftar mata kuliah yang Anda ikuti, pantau progres milestone kelompok, dan masuk ke kelas untuk melihat peserta serta proyek.'}
              </p>
            </div>

            {isDosen && (
              <button
                type="button"
                onClick={() => onNavigate('tambah-mata-kuliah')}
                className="nb-btn shrink-0 inline-flex items-center justify-center gap-unit-2 min-h-12 px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                + Tambah Mata Kuliah
              </button>
            )}
          </section>

          {errorMsg && (
            <div className="p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger font-body text-body-sm font-bold">
              {errorMsg}
            </div>
          )}

          {/* Daftar Kartu Mata Kuliah (US-04 Mahasiswa / US-05 Dosen) */}
          <section id="matakuliah" aria-label={isDosen ? 'Mata kuliah yang diampu' : 'Mata kuliah yang diikuti'} className="flex flex-col gap-unit-4">
            <div className="flex items-center justify-between gap-unit-3">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {isDosen ? 'Mata Kuliah Diampu' : 'Mata Kuliah Saya'}
              </h2>
              <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                {classes.length} Kelas Aktif
              </span>
            </div>

            {isLoading ? (
              <div className="nb-shadow-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-8 text-center font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                Memuat daftar kelas Anda...
              </div>
            ) : classes.length === 0 ? (
              <div className="nb-shadow-md bg-light-surface dark:bg-dark-surface border-[3px] border-dashed border-light-line dark:border-dark-line rounded p-unit-8 flex flex-col items-center text-center gap-unit-4">
                <p className="font-body text-body-md text-light-muted dark:text-dark-muted max-w-md">
                  {isDosen
                    ? 'Anda belum membuat mata kuliah dan kelas apapun. Buat mata kuliah baru untuk memulai.'
                    : 'Anda belum mengikuti kelas manapun. Masukkan kode kelas dari dosen untuk bergabung.'}
                </p>
                {isDosen ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('tambah-mata-kuliah')}
                    className="nb-btn min-h-11 px-unit-5 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                  >
                    + Tambah Mata Kuliah Pertama
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setJoinError('');
                      setShowJoinModal(true);
                    }}
                    className="nb-btn min-h-11 px-unit-5 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                  >
                    + Gabung Kelas Sekarang
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-unit-4 items-stretch">
                {classes.map((cls, index) => (
                  <motion.article
                    key={cls.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => onSelectClass(cls.id)}
                    className="nb-card relative bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col justify-between gap-unit-4 h-full cursor-pointer"
                  >
                    <div className="flex flex-col gap-unit-3">
                      <div className="flex items-center justify-between gap-unit-2">
                        <span
                          className={`px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm font-mono text-label-sm uppercase ${index === 0
                              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                              : 'bg-light-surface-2 dark:bg-dark-surface-2 text-light-on-surface dark:text-dark-on-surface'
                            }`}
                        >
                          {cls.course?.code ?? 'KLS'}
                        </span>

                        <div
                          className="flex items-center gap-unit-2 relative"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="font-mono text-mono-sm font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                            {cls.totalStudents ?? 0} Mahasiswa
                          </span>

                          {isDosen && (
                            <>
                              <button
                                type="button"
                                aria-label={`Opsi untuk ${cls.course?.name ?? cls.name}`}
                                onClick={() =>
                                  setOpenMenuClassId((prev) => (prev === cls.id ? null : cls.id))
                                }
                                className="w-8 h-8 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                  <circle cx="12" cy="5" r="2" />
                                  <circle cx="12" cy="12" r="2" />
                                  <circle cx="12" cy="19" r="2" />
                                </svg>
                              </button>

                              {openMenuClassId === cls.id && (
                                <div className="nb-shadow-sm absolute right-0 top-10 z-30 w-36 bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded overflow-hidden flex flex-col">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditCourse(cls)}
                                    className="px-unit-3 py-unit-2 text-left font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 bg-transparent border-none cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCourse(cls)}
                                    className="px-unit-3 py-unit-2 text-left font-label text-label-sm text-light-danger dark:text-dark-danger hover:bg-red-50 dark:hover:bg-red-950/50 bg-transparent border-t-[2px] border-light-line/20 dark:border-dark-line/20 border-x-0 border-b-0 cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                        {cls.course?.name ?? cls.name}
                      </h3>

                      <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                        {cls.name} · {cls.semester ?? 'Ganjil'} {cls.academicYear ?? '2026/2027'}
                      </p>
                    </div>

                    <div className="pt-unit-3 border-t-[2px] border-light-line/20 dark:border-dark-line/20 flex items-center justify-between gap-unit-2 font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                      <span className="truncate">
                        {isDosen ? `Kode: ${cls.classCode}` : `Dosen: ${cls.lecturer?.name ?? '-'}`}
                      </span>
                      <span className="font-label text-label-sm text-light-primary-text dark:text-dark-primary-text shrink-0">
                        Buka →
                      </span>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Popup Modal Mahasiswa: Gabung Kelas via classCode */}
      <AnimatePresence>
        {!isDosen && showJoinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-unit-4"
            onClick={() => setShowJoinModal(false)}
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
                  onClick={() => setShowJoinModal(false)}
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
                  onClick={() => setShowJoinModal(false)}
                  className="nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isJoining}
                  className="nb-btn min-h-10 px-unit-6 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  {isJoining ? 'Memproses...' : 'Gabung Kelas'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup Modal Dosen: Edit Mata Kuliah */}
      <AnimatePresence>
        {isDosen && editingCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-unit-4"
            onClick={() => setEditingCourse(null)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveEditCourse}
              className="nb-shadow-md w-full max-w-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4"
            >
              <div className="flex items-start justify-between gap-unit-3">
                <div>
                  <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                    Edit Mata Kuliah
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface mt-unit-1">
                    Perbarui Mata Kuliah
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="nb-btn w-9 h-9 grid place-items-center border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-headline text-label-md cursor-pointer"
                  aria-label="Tutup popup"
                >
                  ×
                </button>
              </div>

              {editCourseError && (
                <div className="p-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger font-body text-body-sm font-bold">
                  {editCourseError}
                </div>
              )}

              <div className="flex flex-col gap-unit-3">
                <div className="flex flex-col gap-unit-1">
                  <label className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Kode Mata Kuliah
                  </label>
                  <input
                    type="text"
                    value={editCourseCode}
                    onChange={(e) => setEditCourseCode(e.target.value)}
                    className="w-full min-h-11 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-mono-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>

                <div className="flex flex-col gap-unit-1">
                  <label className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Nama Mata Kuliah
                  </label>
                  <input
                    type="text"
                    value={editCourseName}
                    onChange={(e) => setEditCourseName(e.target.value)}
                    className="w-full min-h-11 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-unit-2 pt-unit-1">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingCourse}
                  className="nb-btn min-h-10 px-unit-6 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  {isSavingCourse ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup Card Konfirmasi Hapus Mata Kuliah */}
      <AnimatePresence>
        {isDosen && confirmDeleteCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-unit-4"
            onClick={() => !isDeletingCourse && setConfirmDeleteCourse(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-delete-course-title"
              className="nb-shadow-md w-full max-w-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4"
            >
              <div className="flex items-start justify-between gap-unit-3">
                <div>
                  <span className="font-mono text-label-sm uppercase text-light-danger dark:text-dark-danger">
                    Konfirmasi Hapus
                  </span>
                  <h2
                    id="confirm-delete-course-title"
                    className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface mt-unit-1"
                  >
                    Hapus Mata Kuliah?
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={isDeletingCourse}
                  onClick={() => setConfirmDeleteCourse(null)}
                  className="nb-btn w-9 h-9 grid place-items-center border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-headline text-label-md cursor-pointer disabled:opacity-60"
                  aria-label="Tutup popup"
                >
                  ×
                </button>
              </div>

              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                Apakah Anda yakin ingin menghapus mata kuliah{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">
                  &ldquo;{confirmDeleteCourse.title}&rdquo;
                </strong>{' '}
                beserta kelasnya? Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="flex items-center justify-end gap-unit-2 pt-unit-2 border-t-[2px] border-light-line/20 dark:border-dark-line/40">
                <button
                  type="button"
                  disabled={isDeletingCourse}
                  onClick={() => setConfirmDeleteCourse(null)}
                  className="nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isDeletingCourse}
                  onClick={confirmDeleteCourseAction}
                  className="nb-btn min-h-10 px-unit-6 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-danger dark:bg-dark-danger text-light-on-danger dark:text-dark-on-danger font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  {isDeletingCourse ? 'Menghapus...' : 'Hapus Mata Kuliah'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
