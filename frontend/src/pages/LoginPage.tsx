import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import authPatternImg from '../assets/auth-illustration.png';
import { authApi, getApiErrorMessage, TOKEN_STORAGE_KEY, USER_STORAGE_KEY, type AuthUser } from '../lib/api';

interface LoginPageProps {
  onNavigate: (page: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLoginSuccess?: (role: 'dosen' | 'mahasiswa', identity: string, user?: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  theme,
  onToggleTheme,
  onLoginSuccess,
}) => {
  const isDark = theme === 'dark';
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = identity.trim();
    if (!val || !password) {
      setFeedback({
        type: 'error',
        message: 'Masukkan email, NUPTK, NIP, atau NIM beserta kata sandi terlebih dahulu.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await authApi.login({ identity: val, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));

      setFeedback({
        type: 'success',
        message: `Masuk berhasil sebagai ${res.user.name} (${res.user.role}). Mengalihkan...`,
      });

      if (onLoginSuccess) {
        setTimeout(() => {
          onLoginSuccess(res.user.role, res.user.name || res.user.email, res.user);
        }, 450);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal masuk. Periksa kembali identitas dan kata sandi Anda.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
      {/* Header halaman masuk */}
      <header className="bg-light-header dark:bg-dark-header border-b-[3px] border-light-line dark:border-dark-line">
        <div className="w-full px-unit-6 lg:px-unit-12 py-unit-3 flex items-center justify-between gap-unit-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-unit-3 min-w-0 no-underline text-inherit bg-transparent border-none cursor-pointer p-0"
          >
            <span
              className="nb-shadow-sm w-9 h-9 shrink-0 grid place-items-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[3px] border-light-line dark:border-dark-line rounded font-headline text-label-md"
              aria-hidden="true"
            >
              GR
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
              GARAP
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            role="switch"
            aria-checked={isDark}
            aria-label="Ganti mode terang dan gelap"
            className="inline-flex items-center gap-unit-2 min-h-11 px-unit-2 cursor-pointer focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus rounded"
          >
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {isDark ? 'Gelap' : 'Terang'}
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
      </header>

      {/* Layout dua kolom: ilustrasi di kiri, form di kanan */}
      <main className="flex-1 flex">
        <article className="w-full flex-1 bg-light-surface dark:bg-dark-surface grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Panel kiri: ilustrasi grafis */}
          <div className="hidden lg:block relative min-h-[480px] border-r-[3px] border-light-line dark:border-dark-line bg-light-on-surface dark:bg-dark-surface overflow-hidden">
            <img
              src={authPatternImg}
              alt="PBL Neo-Brutalism Pattern"
              className="w-full h-full object-cover block"
            />
          </div>

          {/* Panel kanan: formulir masuk */}
          <div className="p-unit-8 lg:p-unit-12 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[480px] mx-auto flex flex-col gap-unit-6"
            >
              <div className="flex flex-col gap-unit-2">
                <span className="inline-flex self-start px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">
                  Akun Lokal Simulasi
                </span>
                <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Masuk ke Akun Anda
                </h1>
                <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                  Gunakan email, NUPTK/NIP, atau NIM untuk masuk ke simulasi GARAP.
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-unit-4">
                <label className="flex flex-col gap-unit-2">
                  <span className="font-label text-label-md">Identitas Pengguna</span>
                  <input
                    type="text"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    placeholder="Contoh: nama@simulasi.edu atau NIM"
                    required
                    className="nb-shadow-sm w-full min-h-12 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-mono-md focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus focus-visible:outline-offset-2"
                  />
                </label>

                <label className="flex flex-col gap-unit-2">
                  <span className="font-label text-label-md">Kata Sandi</span>
                  <div className="flex items-stretch gap-unit-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      required
                      className="nb-shadow-sm flex-1 min-w-0 min-h-12 px-unit-3 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-mono-md focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus focus-visible:outline-offset-2"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-pressed={showPassword}
                      aria-label="Tampilkan atau sembunyikan kata sandi"
                      className="nb-btn shrink-0 inline-flex items-center justify-center gap-unit-2 min-h-12 px-unit-4 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface-2 dark:bg-dark-surface-2 hover:bg-light-primary dark:hover:bg-dark-primary text-light-on-surface dark:text-dark-on-surface dark:hover:text-dark-on-primary font-label text-label-md cursor-pointer focus-visible:outline-[3px] focus-visible:outline-light-focus dark:focus-visible:outline-dark-focus focus-visible:outline-offset-2"
                    >
                      {showPassword ? (
                        <>
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2.5 2.5 0 0 0 2.8 2.8" />
                            <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a16.8 16.8 0 0 1-3.3 4.3" />
                            <path d="M6.6 6.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 4.4-.9" />
                          </svg>
                          <span>Tutup</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>Lihat</span>
                        </>
                      )}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-end pt-unit-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="nb-btn inline-flex items-center justify-center min-h-12 px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? 'Memproses...' : 'Masuk'}
                  </button>
                </div>

                <AnimatePresence>
                  {feedback && (
                    <motion.p
                      key={feedback.message}
                      initial={{ opacity: 0, scale: 0.96, y: 4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                      role="status"
                      aria-live="polite"
                      className={`font-body text-body-sm font-bold ${
                        feedback.type === 'error'
                          ? 'text-light-danger dark:text-dark-danger'
                          : 'text-light-primary-text dark:text-dark-primary-text'
                      }`}
                    >
                      {feedback.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>

              {/* Tautan ke halaman daftar dan beranda  */}
              <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line flex flex-col gap-unit-4">

                <div className="flex flex-wrap items-center justify-between gap-unit-2 pt-unit-2">
                  <span className="font-body text-body-md text-light-muted dark:text-dark-muted">
                    Belum punya akun?
                    <button
                      type="button"
                      onClick={() => onNavigate('register-mahasiswa')}
                      className="font-label text-label-md text-light-primary-text dark:text-dark-primary-text underline ml-1 bg-transparent border-none cursor-pointer p-0"
                    >
                      Daftar Mahasiswa
                    </button>
                    <span className="mx-1">atau</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('register-dosen')}
                      className="font-label text-label-md text-light-primary-text dark:text-dark-primary-text underline bg-transparent border-none cursor-pointer p-0"
                    >
                      Daftar Dosen
                    </button>
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 0.28 }}
                    onClick={() => onNavigate('home')}
                    className="font-label text-label-md text-light-muted dark:text-dark-muted underline bg-transparent border-none cursor-pointer p-0"
                  >
                    Kembali ke Beranda
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </article>
      </main>
    </div>
  );
};
