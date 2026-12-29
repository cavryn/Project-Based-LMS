import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterMahasiswaPage } from './pages/RegisterMahasiswaPage';
import { RegisterDosenPage } from './pages/RegisterDosenPage';
import { TambahMataKuliahPage } from './pages/TambahMataKuliahPage';
import { PeoplePage } from './pages/PeoplePage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectPage } from './pages/ProjectPage';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY, type AuthUser } from './lib/api';

type PageRoute =
  | 'home'
  | 'login'
  | 'register-mahasiswa'
  | 'register-dosen'
  | 'dashboard'
  | 'tambah-mata-kuliah'
  | 'people'
  | 'project';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('pbl-theme');
      if (saved === 'dark') return 'dark';
    } catch {
      // ignore
    }
    return 'light';
  });

  const [currentPage, setCurrentPage] = useState<PageRoute>(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'login') return 'login';
    if (hash === 'register-mahasiswa') return 'register-mahasiswa';
    if (hash === 'register-dosen') return 'register-dosen';
    if (hash === 'dashboard') return 'dashboard';
    if (hash === 'tambah-mata-kuliah') return 'tambah-mata-kuliah';
    if (hash === 'people') return 'people';
    if (hash === 'project') return 'project';
    return 'home';
  });

  const [activeRole, setActiveRole] = useState<'dosen' | 'mahasiswa'>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AuthUser;
        if (parsed.role === 'dosen' || parsed.role === 'mahasiswa') return parsed.role;
      }
    } catch {
      // Abaikan jika gagal membaca user tersimpan
    }
    return 'dosen';
  });
  const [currentUser, setCurrentUser] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AuthUser;
        return parsed.name || parsed.email;
      }
    } catch {
      // Abaikan jika gagal membaca user tersimpan
    }
    return 'hendra.w@simulasi.edu';
  });

  const [selectedClassId, setSelectedClassId] = useState<string>('');

  // Sinkronkan tema terang/malam ke elemen root HTML
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      localStorage.setItem('pbl-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      localStorage.setItem('pbl-theme', 'light');
    }
  }, [theme]);

  // Sinkronkan halaman aktif dengan hash URL
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'login') setCurrentPage('login');
      else if (hash === 'register-mahasiswa') setCurrentPage('register-mahasiswa');
      else if (hash === 'register-dosen') setCurrentPage('register-dosen');
      else if (hash === 'dashboard') setCurrentPage('dashboard');
      else if (hash === 'tambah-mata-kuliah') setCurrentPage('tambah-mata-kuliah');
      else if (hash === 'people') setCurrentPage('people');
      else if (hash === 'project') setCurrentPage('project');
      else if (hash === 'home' || !hash) setCurrentPage('home');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: PageRoute) => {
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLoginSuccess = (role: 'dosen' | 'mahasiswa', identity: string) => {
    setActiveRole(role);
    setCurrentUser(identity);
    navigateTo('dashboard');
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    navigateTo('login');
  };

  const getPageMotion = (page: PageRoute) => {
    if (page === 'register-mahasiswa') {
      return {
        initial: { opacity: 0, x: 64 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -64 },
        transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
      };
    }
    if (page === 'register-dosen') {
      return {
        initial: { opacity: 0, x: -64 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 64 },
        transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
      };
    }
    if (page === 'home') {
      return {
        initial: { opacity: 0 },
        animate: { opacity: [0, 1, 0.3, 1] },
        exit: { opacity: 0 },
        transition: { duration: 0.52, times: [0, 0.3, 0.65, 1], ease: 'easeInOut' as const },
      };
    }
    return {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -10 },
      transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] as const },
    };
  };

  const pageMotion = getPageMotion(currentPage);

  return (
    <div className="relative min-h-screen">
      {/* Perpindahan halaman dengan animasi transisi */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={pageMotion.initial}
          animate={pageMotion.animate}
          exit={pageMotion.exit}
          transition={pageMotion.transition}
        >
          {currentPage === 'home' && (
            <HomePage onNavigate={(p) => navigateTo(p as PageRoute)} theme={theme} onToggleTheme={toggleTheme} />
          )}

          {currentPage === 'login' && (
            <LoginPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              theme={theme}
              onToggleTheme={toggleTheme}
              onLoginSuccess={handleLoginSuccess}
            />
          )}

          {currentPage === 'register-mahasiswa' && (
            <RegisterMahasiswaPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          )}

          {currentPage === 'register-dosen' && (
            <RegisterDosenPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          )}

          {currentPage === 'tambah-mata-kuliah' && (
            <TambahMataKuliahPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              onSelectClass={(classId) => {
                setSelectedClassId(classId);
                navigateTo('people');
              }}
              onLogout={handleLogout}
              theme={theme}
              onToggleTheme={toggleTheme}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'people' && (
            <PeoplePage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              onLogout={handleLogout}
              theme={theme}
              onToggleTheme={toggleTheme}
              activeRole={activeRole}
              currentUser={currentUser}
              initialClassId={selectedClassId}
            />
          )}

          {currentPage === 'dashboard' && (
            <DashboardPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              onSelectClass={(classId) => {
                setSelectedClassId(classId);
                navigateTo('people');
              }}
              onLogout={handleLogout}
              theme={theme}
              onToggleTheme={toggleTheme}
              activeRole={activeRole}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'project' && (
            <ProjectPage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              onLogout={handleLogout}
              theme={theme}
              onToggleTheme={toggleTheme}
              activeRole={activeRole}
              currentUser={currentUser}
            />
          )}
        </motion.div>
      </AnimatePresence>


    </div>
  );
}
