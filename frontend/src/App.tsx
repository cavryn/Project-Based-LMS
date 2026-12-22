import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterMahasiswaPage } from './pages/RegisterMahasiswaPage';
import { RegisterDosenPage } from './pages/RegisterDosenPage';
import { TambahMataKuliahPage } from './pages/TambahMataKuliahPage';
import { PeoplePage } from './pages/PeoplePage';
import { Navbar } from './components/layout/Navbar';
import { Button } from './components/common/Button';
import { Badge } from './components/common/Badge';
import { Card } from './components/common/Card';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY, type AuthUser } from './lib/api';

type PageRoute = 'home' | 'login' | 'register-mahasiswa' | 'register-dosen' | 'dashboard' | 'tambah-mata-kuliah' | 'people';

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

  // State bobot rubrik untuk simulasi dasbor
  const [weights, setWeights] = useState([20, 20, 25, 20, 15]);
  const criteria = [
    'Kejelasan Masalah & Solusi Produk',
    'Transparansi Asumsi & Pembuktian',
    'Engineering & Kompleksitas Teknis',
    'Kelayakan Ruang Lingkup MVP',
    'Validasi Pengujian & Etika',
  ];
  const totalWeight = weights.reduce((acc, curr) => acc + curr, 0);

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

  const handleWeightChange = (index: number, val: number) => {
    const next = [...weights];
    next[index] = Number(val) || 0;
    setWeights(next);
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
              theme={theme}
              onToggleTheme={toggleTheme}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'people' && (
            <PeoplePage
              onNavigate={(p) => navigateTo(p as PageRoute)}
              theme={theme}
              onToggleTheme={toggleTheme}
              activeRole={activeRole}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'dashboard' && (
            <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
              <Navbar
                theme={theme}
                onToggleTheme={toggleTheme}
                activeRole={activeRole}
                onRoleChange={(r) => {
                  if (r === 'dosen' || r === 'mahasiswa') setActiveRole(r);
                }}
              />

              <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 grid gap-8">
                {/* Ringkasan peran dan status sesi aktif  */}
                <div className="border-[3px] border-light-line dark:border-dark-line bg-light-surface dark:bg-dark-surface p-6 md:p-8 nb-shadow-lg rounded">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-mono font-bold tracking-widest text-light-primary-text dark:text-dark-primary-text uppercase">
                      Sprint 1 Aktif · Ruang Kerja Simulasi
                    </span>
                    <span className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">
                      ID Masuk: <strong>{currentUser}</strong>
                    </span>
                  </div>
                  <h1 className="text-2xl md:text-4xl font-headline font-black mb-3">
                    Ruang Kerja {activeRole === 'dosen' ? 'Dosen Pengampu' : 'Mahasiswa'} · PBL-LMS
                  </h1>
                  <p className="text-light-muted dark:text-dark-muted max-w-3xl text-sm md:text-base mb-6">
                    Selamat datang di lingkungan kerja proyek berbasis tim. Halaman ini mensimulasikan sesi aktif setelah autentikasi lokal terenkripsi (PB-04 &amp; PB-05).
                  </p>

                  <div className="flex flex-wrap gap-3 items-center">
                    <Badge variant="primary">Peran: {activeRole.toUpperCase()}</Badge>
                    <Badge variant="soft">PB-04 &amp; PB-05 Terverifikasi</Badge>
                    {activeRole === 'dosen' && (
                      <Button variant="primary" size="sm" onClick={() => navigateTo('tambah-mata-kuliah')}>
                        + Tambah Mata Kuliah
                      </Button>
                    )}
                    <Button variant="warn" size="sm" onClick={() => navigateTo('people')}>
                      People / Peserta Kelas
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => navigateTo('home')}>
                      Kembali ke Beranda
                    </Button>
                    <Button variant="danger" size="sm" onClick={handleLogout}>
                      Keluar / Ganti Akun
                    </Button>
                  </div>
                </div>

                {/* Kartu informasi utama dasbor */}
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Card 1: Milestone Tahapan */}
                  <Card title="Milestone Proyek" badge={<Badge variant="primary">Aktif</Badge>}>
                    <div className="space-y-4 text-sm">
                      <div className="p-3 border-2 border-light-line dark:border-dark-line bg-light-surface-2 dark:bg-dark-surface-2 rounded">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold">M1: Proposal &amp; Scope</span>
                          <Badge variant="ink">Selesai</Badge>
                        </div>
                        <div className="text-xs text-light-muted dark:text-dark-muted">Tenggat: 16 Okt 2026</div>
                      </div>

                      <div className="p-3 border-2 border-light-line dark:border-dark-line bg-light-surface-2 dark:bg-dark-surface-2 rounded">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold">M2: Prototipe MVP</span>
                          <Badge variant="primary">Proses</Badge>
                        </div>
                        <div className="text-xs text-light-muted dark:text-dark-muted">Tenggat: 13 Nov 2026 (Peer Review Dibuka)</div>
                      </div>

                      <div className="p-3 border-2 border-light-line dark:border-dark-line bg-light-surface-2 dark:bg-dark-surface-2 rounded">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold">M3: Pengujian &amp; Laporan</span>
                          <Badge variant="default">Terkunci</Badge>
                        </div>
                        <div className="text-xs text-light-muted dark:text-dark-muted">Tenggat: 27 Nov 2026</div>
                      </div>
                    </div>
                  </Card>

                  {/* Card 2: Kelompok Saya */}
                  <Card title="Kelompok Proyek" badge={<Badge variant="soft">Tim 03</Badge>}>
                    <div className="space-y-3 text-sm">
                      <div className="font-bold border-b border-light-line dark:border-dark-line pb-1">
                        Anggota Kelompok 03 (PBL-IF13)
                      </div>
                      <ul className="space-y-2">
                        <li className="flex justify-between items-center">
                          <span>1. Ahmad Fauzi (Ketua)</span>
                          <span className="text-xs font-mono text-light-muted dark:text-dark-muted">NIM 001202601</span>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>2. Rani Pratama</span>
                          <span className="text-xs font-mono text-light-muted dark:text-dark-muted">NIM 001202602</span>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>3. Dimas Satria</span>
                          <span className="text-xs font-mono text-light-muted dark:text-dark-muted">NIM 001202603</span>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>4. Karina Putri</span>
                          <span className="text-xs font-mono text-light-muted dark:text-dark-muted">NIM 001202604</span>
                        </li>
                      </ul>
                      <div className="pt-2 text-xs text-light-muted dark:text-dark-muted italic">
                        *Peer assessment dilakukan secara anonim anti-duplikasi (PB-30).
                      </div>
                    </div>
                  </Card>

                  {/* Card 3: Validasi Bobot Rubrik */}
                  <Card
                    title="Rubrik Penilaian Digital"
                    badge={
                      <Badge variant={totalWeight === 100 ? 'primary' : 'danger'}>
                        Total: {totalWeight}%
                      </Badge>
                    }
                  >
                    <div className="space-y-3 text-sm">
                      <div className="text-xs text-light-muted dark:text-dark-muted mb-2">
                        Validasi ketat sistem (PB-23): Bobot rubrik wajib tepat 100%.
                      </div>
                      {criteria.map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2">
                          <span className="text-xs truncate flex-1">{c}</span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={weights[idx]}
                              onChange={(e) => handleWeightChange(idx, Number(e.target.value))}
                              className="w-14 px-1 py-0.5 text-right font-mono text-xs border border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface"
                            />
                            <span className="text-xs font-mono">%</span>
                          </div>
                        </div>
                      ))}
                      {totalWeight !== 100 && (
                        <div className="p-2 border border-light-danger bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200 text-xs rounded font-bold">
                          Peringatan: Total bobot saat ini {totalWeight}%. Harus tepat 100% sebelum disimpan!
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              </main>
            </div>
          )}
        </motion.div>
      </AnimatePresence>


    </div>
  );
}
