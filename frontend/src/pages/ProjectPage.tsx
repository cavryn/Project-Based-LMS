import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  coursesApi,
  getApiErrorMessage,
  projectsApi,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  type AuthUser,
  type CourseItem,
  type ProjectItem,
  type ProjectStatus,
  type ProjectTemplateItem,
} from '../lib/api';

interface ProjectPageProps {
  onNavigate: (page: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currentUser?: string;
}

type ViewMode = 'list' | 'form';

export const ProjectPage: React.FC<ProjectPageProps> = ({
  onNavigate,
  theme,
  onToggleTheme,
  currentUser = 'Dosen GARAP',
}) => {
  const isDark = theme === 'dark';

  const [courseMenuOpen, setCourseMenuOpen] = useState(true);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [templates, setTemplates] = useState<ProjectTemplateItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  // Form state (sesuai layout Buat Project Baru + opsi template US-06/US-07)
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openMenuProjectId, setOpenMenuProjectId] = useState<string | null>(null);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState<ProjectItem | null>(null);
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  const handleMakeTemplate = async (project: ProjectItem) => {
    setOpenMenuProjectId(null);
    const targetCourseId = project.course?.id || courses[0]?.id;
    if (!targetCourseId) {
      setFeedback({
        type: 'error',
        message: 'Mata kuliah project tidak ditemukan untuk membuat template.',
      });
      return;
    }

    setFeedback(null);
    try {
      await projectsApi.createProject({
        courseId: targetCourseId,
        title: project.title,
        description: project.description ?? undefined,
        status: project.status,
        saveAsTemplate: true,
        templateName: project.title,
        templateDescription: project.description ?? undefined,
      });
      setFeedback({
        type: 'success',
        message: `Project "${project.title}" berhasil dijadikan Template Project.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal menjadikan project sebagai template.'),
      });
    }
  };

  const handleDeleteProject = (project: ProjectItem) => {
    setOpenMenuProjectId(null);
    setConfirmDeleteProject(project);
  };

  const confirmDeleteProjectAction = async () => {
    if (!confirmDeleteProject) return;
    const project = confirmDeleteProject;
    setIsDeletingProject(true);
    setFeedback(null);
    try {
      await projectsApi.deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      setFeedback({
        type: 'success',
        message: `Project "${project.title}" berhasil dihapus.`,
      });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Gagal menghapus project.');
      if (msg.toLowerCase().includes('cannot delete') || msg.toLowerCase().includes('not found')) {
        setProjects((prev) => prev.filter((p) => p.id !== project.id));
        setFeedback({
          type: 'success',
          message: `Project "${project.title}" dihapus dari daftar (endpoint DELETE /api/projects/:id belum tersedia di backend).`,
        });
      } else {
        setFeedback({ type: 'error', message: msg });
      }
    } finally {
      setIsDeletingProject(false);
      setConfirmDeleteProject(null);
    }
  };

  const savedUser: AuthUser | null = (() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  })();

  const displayMeta = savedUser
    ? `${savedUser.name} · NIP ${savedUser.identifier}`
    : currentUser;

  const loadData = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    setIsLoading(true);
    try {
      const [courseList, projectList, templateList] = await Promise.all([
        coursesApi.findMyCourses().catch(() => [] as CourseItem[]),
        projectsApi.getProjects().catch(() => [] as ProjectItem[]),
        projectsApi.getTemplates().catch(() => [] as ProjectTemplateItem[]),
      ]);

      setCourses(courseList);
      setProjects(projectList);
      setTemplates(templateList);

      if (courseList.length > 0 && !courseId) {
        setCourseId(courseList[0].id);
      }
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setEditingProjectId(null);
    setSelectedTemplateId('');
    setCourseId(courses[0]?.id ?? '');
    setTitle('');
    setDescription('');
    setStatus('active');
    setSaveAsTemplate(false);
    setTemplateName('');
    setTemplateDescription('');
    setFeedback(null);
  };

  const openCreateForm = () => {
    resetForm();
    setViewMode('form');
  };

  const openCreateFromTemplate = async (template: ProjectTemplateItem) => {
    resetForm();
    setSelectedTemplateId(template.id);
    setTitle(template.name);
    setDescription(template.description ?? '');
    if (template.course?.id) {
      setCourseId(template.course.id);
    }
    setViewMode('form');

    try {
      const detail = await projectsApi.getTemplateById(template.id);
      setTitle(detail.name);
      setDescription(detail.description ?? '');
      if (detail.course?.id) {
        setCourseId(detail.course.id);
      }
    } catch {
      // Gunakan data ringkas template jika detail gagal dimuat
    }
  };

  const openEditForm = async (project: ProjectItem) => {
    resetForm();
    setEditingProjectId(project.id);
    setCourseId(project.course?.id ?? courses[0]?.id ?? '');
    setTitle(project.title);
    setDescription(project.description ?? '');
    setStatus(project.status);
    setViewMode('form');

    try {
      const detail = await projectsApi.getProjectById(project.id);
      setTitle(detail.title);
      setDescription(detail.description ?? '');
      setStatus(detail.status);
      if (detail.course?.id) {
        setCourseId(detail.course.id);
      }
    } catch {
      // Gunakan data ringkas jika detail gagal dimuat
    }
  };

  const handleSelectTemplateInForm = async (tplId: string) => {
    setSelectedTemplateId(tplId);
    if (!tplId) return;
    try {
      const tpl = await projectsApi.getTemplateById(tplId);
      setTitle(tpl.name);
      setDescription(tpl.description ?? '');
      if (tpl.course?.id) {
        setCourseId(tpl.course.id);
      }
      setSaveAsTemplate(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal memuat detail template.'),
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (!editingProjectId && !courseId) {
      setFeedback({
        type: 'error',
        message: 'Pilih mata kuliah terlebih dahulu atau buat mata kuliah baru.',
      });
      return;
    }

    if (!trimmedTitle) {
      setFeedback({
        type: 'error',
        message: 'Judul project wajib diisi.',
      });
      return;
    }

    if (!editingProjectId && !selectedTemplateId && saveAsTemplate && !templateName.trim()) {
      setFeedback({
        type: 'error',
        message: 'Masukkan nama template jika ingin menyimpan project sebagai template.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (editingProjectId) {
        await projectsApi.updateProject(editingProjectId, {
          title: trimmedTitle,
          description: trimmedDesc || undefined,
          status,
        });
        setFeedback({
          type: 'success',
          message: 'Perubahan project berhasil disimpan secara independen.',
        });
      } else if (selectedTemplateId) {
        const res = await projectsApi.createFromTemplate(selectedTemplateId, {
          courseId: courseId || undefined,
          title: trimmedTitle,
          description: trimmedDesc || undefined,
          status,
        });
        setFeedback({
          type: 'success',
          message: `Project dari template berhasil dibuat (Kode Undangan: ${res.project.inviteCode}).`,
        });
      } else {
        const res = await projectsApi.createProject({
          courseId,
          title: trimmedTitle,
          description: trimmedDesc || undefined,
          status,
          saveAsTemplate,
          templateName: saveAsTemplate ? templateName.trim() : undefined,
          templateDescription:
            saveAsTemplate && templateDescription.trim()
              ? templateDescription.trim()
              : undefined,
        });
        setFeedback({
          type: 'success',
          message: saveAsTemplate
            ? `Project & template "${res.template?.name ?? templateName.trim()}" berhasil disimpan (Kode Undangan: ${res.project.inviteCode}).`
            : `Project berhasil dibuat (Kode Undangan: ${res.project.inviteCode}).`,
        });
      }

      await loadData();
      setTimeout(() => {
        setViewMode('list');
      }, 650);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal menyimpan project.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
      {/* Header utama ruang kerja */}
      <header className="sticky top-0 z-20 bg-light-header dark:bg-dark-header border-b-[3px] border-light-line dark:border-dark-line">
        <div className="w-full px-unit-4 lg:px-unit-6 py-unit-3 flex items-center justify-between gap-unit-4">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-unit-3 min-w-0 bg-transparent border-none p-0 cursor-pointer text-left"
          >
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
          </button>

          <div className="flex items-center gap-unit-3 shrink-0">
            <span
              role="status"
              className="hidden sm:inline-flex items-center px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-label-sm uppercase"
            >
              Dosen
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

      {/* Layout dua kolom: sidebar menu dosen & area konten Project */}
      <div className="flex-1 flex flex-col lg:flex-row">
        <aside className="w-full lg:w-[250px] shrink-0 bg-light-header dark:bg-dark-header border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-light-line dark:border-dark-line p-unit-4 flex flex-col justify-between gap-unit-6">
          <div className="flex flex-col gap-unit-3">
            <span className="font-mono text-label-sm uppercase text-light-on-surface/80 dark:text-dark-muted px-unit-2">
              Menu Dosen
            </span>

            <nav aria-label="Menu navigasi dosen" className="flex flex-col gap-unit-2">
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

              <div className="flex flex-col gap-unit-1">
                <button
                  type="button"
                  onClick={() => setCourseMenuOpen((prev) => !prev)}
                  className="flex items-center justify-between gap-unit-2 px-unit-3 py-unit-2 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 font-label text-label-md bg-transparent border-none cursor-pointer"
                >
                  <span className="flex items-center gap-unit-3">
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
                  <div className="pl-unit-6 pr-unit-2 py-unit-1 flex flex-col gap-unit-2">
                    {courses.length === 0 ? (
                      <span className="font-body text-body-sm text-light-on-surface/80 dark:text-dark-muted">
                        Belum ada kelas
                      </span>
                    ) : (
                      courses.map((course) => (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => onNavigate('people')}
                          className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate text-left bg-transparent border-none p-0 cursor-pointer hover:underline"
                        >
                          {course.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="nb-shadow-sm flex items-center gap-unit-3 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer text-left"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                  <path d="M4 21V4" />
                  <path d="M4 4h12l-2 4 2 4H4" />
                </svg>
                <span>Project</span>
              </button>
            </nav>
          </div>

          <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface break-words">
            {displayMeta}
          </div>
        </aside>

        {/* Konten Utama */}
        <main className="flex-1 p-unit-6 lg:p-unit-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[820px] mx-auto flex flex-col gap-unit-6"
          >
            {viewMode === 'form' ? (
              <>
                <div>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className="nb-btn inline-flex items-center gap-unit-2 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface font-label text-label-md cursor-pointer"
                  >
                    &larr; Kembali ke Daftar Project
                  </button>
                </div>

                <div className="flex flex-col gap-unit-2">
                  <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                    {editingProjectId ? 'Edit Project' : 'Buat Project'}
                  </span>
                  <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                    {editingProjectId ? 'Perbarui Project' : 'Buat Project Baru'}
                  </h1>
                  <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                    {editingProjectId
                      ? 'Perubahan pada project ini bersifat independen dan tidak mengubah template aslinya.'
                      : 'Tentukan mata kuliah, deskripsi singkat, serta opsi simpan sebagai template untuk digunakan kembali.'}
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="nb-shadow-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 lg:p-unit-8 flex flex-col gap-unit-6"
                >
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        role="alert"
                        className={`p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-sm font-bold ${
                          feedback.type === 'success'
                            ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                            : 'bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger'
                        }`}
                      >
                        {feedback.message}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Pilih template tersimpan (US-07) jika sedang mode buat baru */}
                  {!editingProjectId && templates.length > 0 && (
                    <div className="flex flex-col gap-unit-2 pb-unit-4 border-b-[2px] border-light-line/20 dark:border-dark-line/40">
                      <label
                        htmlFor="project-template-select"
                        className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text"
                      >
                        Gunakan Template Tersimpan (Opsional)
                      </label>
                      <select
                        id="project-template-select"
                        value={selectedTemplateId}
                        onChange={(e) => handleSelectTemplateInForm(e.target.value)}
                        className="w-full min-h-11 px-unit-3 py-unit-2 bg-light-surface-2 dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                      >
                        <option value="">-- Buat dari awal (tanpa template) --</option>
                        {templates.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            {tpl.name}
                            {tpl.course ? ` · ${tpl.course.code} ${tpl.course.name}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-col gap-unit-4">
                    <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                      Informasi Project
                    </span>

                    <div className="flex flex-col gap-unit-1.5">
                      <label
                        htmlFor="project-course"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Mata kuliah
                      </label>
                      <select
                        id="project-course"
                        value={courseId}
                        disabled={Boolean(editingProjectId)}
                        onChange={(e) => setCourseId(e.target.value)}
                        className="w-full min-h-11 px-unit-3 py-unit-2 bg-light-surface dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary disabled:opacity-60"
                      >
                        {courses.length === 0 ? (
                          <option value="">Belum ada mata kuliah tersedia</option>
                        ) : (
                          courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.code} · {c.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="flex flex-col gap-unit-1.5">
                      <label
                        htmlFor="project-title"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Judul project
                      </label>
                      <input
                        id="project-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Prototipe Ruang PBL-LMS"
                        className="w-full min-h-11 px-unit-3 py-unit-2 bg-light-surface dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-muted dark:placeholder:text-dark-muted focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-unit-1.5">
                      <label
                        htmlFor="project-description"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Deskripsi &amp; tujuan project
                      </label>
                      <textarea
                        id="project-description"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Jelaskan masalah yang diselesaikan, luaran utama kelompok, dan kriteria keberhasilan project..."
                        className="w-full px-unit-3 py-unit-2 bg-light-surface dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-muted dark:placeholder:text-dark-muted focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                      />
                    </div>

                    {editingProjectId && (
                      <div className="flex flex-col gap-unit-1.5">
                        <label
                          htmlFor="project-status"
                          className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                        >
                          Status project
                        </label>
                        <select
                          id="project-status"
                          value={status}
                          onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                          className="w-full min-h-11 px-unit-3 py-unit-2 bg-light-surface dark:bg-dark-surface-2 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                        >
                          <option value="active">Active</option>
                          <option value="draft">Draft</option>
                          <option value="completed">Completed</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                    )}

                    {/* Opsi Simpan sebagai Template (hanya saat buat project baru dari awal) */}
                    {!editingProjectId && !selectedTemplateId && (
                      <div className="pt-unit-2 flex flex-col gap-unit-3">
                        <label className="inline-flex items-center gap-unit-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={saveAsTemplate}
                            onChange={(e) => setSaveAsTemplate(e.target.checked)}
                            className="w-4 h-4 accent-light-primary dark:accent-dark-primary cursor-pointer"
                          />
                          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            Simpan project ini sebagai Template Project
                          </span>
                        </label>

                        {saveAsTemplate && (
                          <div className="p-unit-4 border-[2px] border-dashed border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 flex flex-col gap-unit-3">
                            <div className="flex flex-col gap-unit-1">
                              <label
                                htmlFor="template-name"
                                className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                              >
                                Nama template
                              </label>
                              <input
                                id="template-name"
                                type="text"
                                value={templateName}
                                onChange={(e) => setTemplateName(e.target.value)}
                                placeholder="Template Capstone PBL Semester Ganjil"
                                className="w-full min-h-10 px-unit-3 py-unit-1.5 bg-light-surface dark:bg-dark-surface border-[2px] border-light-line dark:border-dark-line rounded font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                              />
                            </div>

                            <div className="flex flex-col gap-unit-1">
                              <label
                                htmlFor="template-desc"
                                className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                              >
                                Deskripsi template (opsional)
                              </label>
                              <input
                                id="template-desc"
                                type="text"
                                value={templateDescription}
                                onChange={(e) => setTemplateDescription(e.target.value)}
                                placeholder="Template standar proyek berbasis tim..."
                                className="w-full min-h-10 px-unit-3 py-unit-1.5 bg-light-surface dark:bg-dark-surface border-[2px] border-light-line dark:border-dark-line rounded font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line flex items-center justify-end gap-unit-3">
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className="nb-btn px-unit-6 py-unit-2.5 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface font-label text-label-md cursor-pointer"
                      >
                        Batal
                      </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="nb-btn px-unit-6 py-unit-2.5 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting
                        ? 'Menyimpan...'
                        : editingProjectId
                          ? 'Simpan Perubahan'
                          : 'Simpan Project'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-unit-4">
                  <div className="flex flex-col gap-unit-2">
                    <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                      Manajemen Project &amp; Template
                    </span>
                    <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                      Daftar Project
                    </h1>
                    <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                      Buat project baru, simpan sebagai template, atau gunakan template tersimpan untuk kelas baru.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="nb-btn shrink-0 inline-flex items-center justify-center gap-unit-2 min-h-12 px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
                  >
                    + Buat Project Baru
                  </button>
                </div>

                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      role="alert"
                      className={`p-unit-4 border-[3px] border-light-line dark:border-dark-line rounded font-body text-body-sm font-bold ${
                        feedback.type === 'success'
                          ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                          : 'bg-red-100 dark:bg-red-950 text-light-danger dark:text-dark-danger'
                      }`}
                    >
                      {feedback.message}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Daftar Project Dosen */}
                <section className="flex flex-col gap-unit-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Project Aktif &amp; Tersimpan
                    </h2>
                    <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                      {projects.length} Project
                    </span>
                  </div>

                  {isLoading ? (
                    <div className="nb-shadow-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 text-center font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                      Memuat daftar project...
                    </div>
                  ) : projects.length === 0 ? (
                    <div className="nb-shadow-md bg-light-surface dark:bg-dark-surface border-[3px] border-dashed border-light-line dark:border-dark-line rounded p-unit-8 flex flex-col items-center text-center gap-unit-4">
                      <p className="font-body text-body-md text-light-muted dark:text-dark-muted max-w-md">
                        Belum ada project yang dibuat. Klik tombol di bawah untuk membuat project pertama Anda.
                      </p>
                      <button
                        type="button"
                        onClick={openCreateForm}
                        className="nb-btn px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                      >
                        + Buat Project Pertama
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4 items-stretch">
                      {projects.map((project) => (
                        <article
                          key={project.id}
                          className="nb-card relative bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col justify-between gap-unit-4 h-full"
                        >
                          <div className="flex flex-col gap-unit-3">
                            <div className="flex items-center justify-between gap-unit-2">
                              <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">
                                {project.course?.code ?? 'PROJECT'}
                              </span>

                              <div className="flex items-center gap-unit-2 relative">
                                <span className="font-mono text-mono-sm uppercase text-light-muted dark:text-dark-muted">
                                  {project.status}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Opsi untuk ${project.title}`}
                                  onClick={() =>
                                    setOpenMenuProjectId((prev) =>
                                      prev === project.id ? null : project.id,
                                    )
                                  }
                                  className="w-8 h-8 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                                >
                                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <circle cx="12" cy="5" r="2" />
                                    <circle cx="12" cy="12" r="2" />
                                    <circle cx="12" cy="19" r="2" />
                                  </svg>
                                </button>

                                {openMenuProjectId === project.id && (
                                  <div className="nb-shadow-sm absolute right-0 top-10 z-30 w-44 bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded overflow-hidden flex flex-col">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuProjectId(null);
                                        openEditForm(project);
                                      }}
                                      className="px-unit-3 py-unit-2 text-left font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 bg-transparent border-none cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleMakeTemplate(project)}
                                      className="px-unit-3 py-unit-2 text-left font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-2 dark:hover:bg-dark-surface-2 bg-transparent border-t-[2px] border-light-line/20 dark:border-dark-line/20 border-x-0 border-b-0 cursor-pointer"
                                    >
                                      Jadikan Template
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProject(project)}
                                      className="px-unit-3 py-unit-2 text-left font-label text-label-sm text-light-danger dark:text-dark-danger hover:bg-red-50 dark:hover:bg-red-950/50 bg-transparent border-t-[2px] border-light-line/20 dark:border-dark-line/20 border-x-0 border-b-0 cursor-pointer"
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                              {project.title}
                            </h3>
                            {project.description && (
                              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted line-clamp-2">
                                {project.description}
                              </p>
                            )}
                          </div>

                          <div className="pt-unit-3 border-t-[2px] border-light-line/20 dark:border-dark-line/40 flex items-center justify-between gap-unit-3">
                            <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                              Kode: {project.inviteCode}
                            </span>
                            <span className="font-label text-label-sm text-light-primary-text dark:text-dark-primary-text">
                              Aktif
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Daftar Template Tersimpan (US-07) */}
                <section className="flex flex-col gap-unit-4 pt-unit-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Template Project Tersimpan
                    </h2>
                    <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                      {templates.length} Template
                    </span>
                  </div>

                  {templates.length === 0 ? (
                    <div className="bg-light-surface dark:bg-dark-surface border-[2px] border-dashed border-light-line dark:border-dark-line rounded p-unit-6 text-center font-body text-body-sm text-light-muted dark:text-dark-muted">
                      Belum ada template tersimpan. Centang opsi &ldquo;Simpan project ini sebagai Template Project&rdquo; saat membuat project baru.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4 items-stretch">
                      {templates.map((tpl) => (
                        <article
                          key={tpl.id}
                          className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col justify-between gap-unit-4 h-full"
                        >
                          <div className="flex flex-col gap-unit-2">
                            <span className="self-start inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">
                              Template
                            </span>
                            <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                              {tpl.name}
                            </h3>
                            {tpl.description && (
                              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                                {tpl.description}
                              </p>
                            )}
                          </div>

                          <div className="pt-unit-3 border-t-[2px] border-light-line/20 dark:border-dark-line/40 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => openCreateFromTemplate(tpl)}
                              className="nb-btn px-unit-4 py-unit-1.5 border-[2px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm cursor-pointer"
                            >
                              Gunakan Template
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </motion.div>
        </main>
      </div>

      {/* Popup Card Konfirmasi Hapus Project */}
      <AnimatePresence>
        {confirmDeleteProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-unit-4"
            onClick={() => !isDeletingProject && setConfirmDeleteProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-delete-project-title"
              className="nb-shadow-md w-full max-w-md bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4"
            >
              <div className="flex items-start justify-between gap-unit-3">
                <div>
                  <span className="font-mono text-label-sm uppercase text-light-danger dark:text-dark-danger">
                    Konfirmasi Hapus
                  </span>
                  <h2
                    id="confirm-delete-project-title"
                    className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface mt-unit-1"
                  >
                    Hapus Project?
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={isDeletingProject}
                  onClick={() => setConfirmDeleteProject(null)}
                  className="nb-btn w-9 h-9 grid place-items-center border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 font-headline text-label-md cursor-pointer disabled:opacity-60"
                  aria-label="Tutup popup"
                >
                  ×
                </button>
              </div>

              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">
                Apakah Anda yakin ingin menghapus project{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">
                  &ldquo;{confirmDeleteProject.title}&rdquo;
                </strong>
                ? Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="flex items-center justify-end gap-unit-2 pt-unit-2 border-t-[2px] border-light-line/20 dark:border-dark-line/40">
                <button
                  type="button"
                  disabled={isDeletingProject}
                  onClick={() => setConfirmDeleteProject(null)}
                  className="nb-btn min-h-10 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isDeletingProject}
                  onClick={confirmDeleteProjectAction}
                  className="nb-btn min-h-10 px-unit-6 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-danger dark:bg-dark-danger text-light-on-danger dark:text-dark-on-danger font-label text-label-md cursor-pointer disabled:opacity-60"
                >
                  {isDeletingProject ? 'Menghapus...' : 'Hapus Project'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
