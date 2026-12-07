import React from 'react';
import { motion } from 'motion/react';
import heroImg from '../assets/hero-illustration.png';

interface HomePageProps {
  onNavigate: (page: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, theme, onToggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-on-bg dark:text-dark-on-bg font-body antialiased">
      {/* Navbar utama beranda  */}
      <header className="sticky top-0 z-20 bg-light-header dark:bg-dark-header border-b-[3px] border-light-line dark:border-dark-line">
        <div className="w-full px-unit-6 py-unit-3 flex items-center justify-between gap-unit-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-unit-3 min-w-0 no-underline text-inherit cursor-pointer"
          >
            <span
              className="nb-shadow-sm w-10 h-10 shrink-0 grid place-items-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[3px] border-light-line dark:border-dark-line rounded font-headline text-label-md"
              aria-hidden="true"
            >
              GR
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
              GARAP
            </span>
          </a>

          <nav aria-label="Navigasi halaman utama" className="hidden md:flex items-center gap-unit-6">
            <a
              href="#tentang"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('tentang')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline cursor-pointer"
            >
              Tentang
            </a>
            <a
              href="#alur"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('alur')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline cursor-pointer"
            >
              Alur
            </a>
            <a
              href="#hubungi-kami"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('hubungi-kami')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline cursor-pointer"
            >
              Hubungi Kami
            </a>
          </nav>

          <div className="flex items-center gap-unit-3 shrink-0">
            {/* Tombol ganti tema terang/malam */}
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

            {/* Masuk CTA Button */}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="nb-btn inline-flex items-center justify-center min-h-11 px-unit-4 py-unit-2 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md no-underline cursor-pointer"
            >
              Masuk
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Bagian pembuka utama */}
        <section className="border-b-[3px] border-light-line dark:border-dark-line">
          <div className="w-full">
            <article className="w-full nb-shadow-lg bg-light-bg dark:bg-dark-bg border-[3px] border-light-line dark:border-dark-line grid grid-cols-1 lg:grid-cols-2 items-stretch overflow-hidden">
              <div className="p-unit-8 lg:p-unit-12 flex flex-col gap-unit-4 items-start justify-center">
                <span className="inline-flex self-start px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">
                  GARAP
                </span>
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  Pembelajaran berbasis proyek yang terukur dan adil.
                </h1>
                <p className="font-body text-body-lg text-light-muted dark:text-dark-muted max-w-prose text-pretty">
                  GARAP membantu dosen dan mahasiswa mengelola pembelajaran berbasis proyek dengan penilaian yang jelas, kolaboratif, dan adil bagi setiap anggota kelompok.
                </p>
                <div className="flex flex-wrap items-center gap-unit-3 pt-unit-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="nb-btn inline-flex items-center justify-center gap-unit-2 min-h-12 px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-primary dark:bg-dark-primary hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover text-light-on-primary dark:text-dark-on-primary font-label text-label-lg no-underline cursor-pointer"
                  >
                    <span>Masuk ke GARAP</span>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="M13 6l6 6-6 6" />
                    </svg>
                  </button>

                </div>
              </div>

              <div className="relative min-h-[280px] lg:min-h-0 w-full overflow-hidden bg-light-bg dark:bg-dark-bg">
                <img
                  src={heroImg}
                  alt="Ilustrasi kreativitas dan kolaborasi pembelajaran berbasis proyek"
                  className="w-full h-auto lg:absolute lg:inset-0 lg:w-full lg:h-full object-cover block mix-blend-multiply brightness-105 contrast-105 dark:mix-blend-normal dark:brightness-100 dark:contrast-100"
                />
              </div>

              {/* Tiga poin keunggulan utama di bawah hero */}
              <div className="lg:col-span-2 px-unit-8 lg:px-unit-12 py-unit-6 bg-light-bg dark:bg-dark-bg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-unit-4">
                  <div className="nb-card bg-light-bg dark:bg-dark-bg border-[3px] border-light-line dark:border-dark-line rounded p-unit-4 flex items-center gap-unit-3">
                    <span className="nb-shadow-sm w-10 h-10 shrink-0 grid place-items-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-[2px] border-light-line dark:border-dark-line rounded-sm" aria-hidden="true">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                        <path d="M9 11l3 3L22 4" />
                        <path d="M21 12v7H3V5h11" />
                      </svg>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">Kriteria Terstruktur</span>
                      <span className="font-body text-body-sm text-light-muted dark:text-dark-muted">Bobot penilaian jelas sejak awal proyek</span>
                    </div>
                  </div>

                  <div className="nb-card bg-light-bg dark:bg-dark-bg border-[3px] border-light-line dark:border-dark-line rounded p-unit-4 flex items-center gap-unit-3">
                    <span className="nb-shadow-sm w-10 h-10 shrink-0 grid place-items-center bg-warn text-on-warn border-[2px] border-light-line dark:border-dark-line rounded-sm" aria-hidden="true">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">Kontribusi Terukur</span>
                      <span className="font-body text-body-sm text-light-muted dark:text-dark-muted">Saling menilai antaranggota secara anonim</span>
                    </div>
                  </div>

                  <div className="nb-card bg-light-bg dark:bg-dark-bg border-[3px] border-light-line dark:border-dark-line rounded p-unit-4 flex items-center gap-unit-3">
                    <span className="nb-shadow-sm w-10 h-10 shrink-0 grid place-items-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[2px] border-light-line dark:border-dark-line rounded-sm" aria-hidden="true">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                        <path d="M12 20V10" />
                        <path d="M18 20V4" />
                        <path d="M6 20v-4" />
                      </svg>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">Hasil Akhir Adil</span>
                      <span className="font-body text-body-sm text-light-muted dark:text-dark-muted">Nilai individu mencerminkan usaha nyata</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Tentang Section (Gabungan Tentang Kami + Tentang Project) */}
        <section id="tentang" className="py-unit-12 bg-light-bg dark:bg-dark-bg">
          <div className="max-w-[1120px] mx-auto px-unit-6 flex flex-col gap-unit-6">
            <div className="flex flex-col gap-unit-2">
              <span className="inline-flex self-start px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface text-light-primary-text dark:text-dark-primary-text font-mono text-label-sm uppercase">
                Tentang
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-balance">
                Mengubah cara penilaian mata kuliah berbasis proyek
              </h2>
            </div>

            {/* Card Panjang di Atas (Tentang Kami) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 lg:p-unit-8 flex flex-col gap-unit-4">
                <div className="flex items-center justify-between gap-unit-3">
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">
                    Tim Pengembang · IF13PP13
                  </span>
                  <span className="w-9 h-9 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-bg dark:bg-dark-bg" aria-hidden="true">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </span>
                </div>
                <h3 className="font-headline text-headline-md">GARAP — Project-Based Learning Management System</h3>
                <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                  GARAP dikembangkan sebagai proyek capstone untuk membantu dosen dan mahasiswa mengelola kelas berbasis proyek secara terstruktur—mulai dari pembentukan kelompok, pemantauan tahapan, penilaian rubrik digital, hingga peer assessment anonim yang adil bagi setiap individu.
                </p>
              </article>
            </motion.div>

            {/* 2 Card di Bawah (Tantangan Umum & Pendekatan GARAP) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-6 items-stretch">
              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4 h-full">
                <div className="flex items-center justify-between gap-unit-3">
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-warn text-on-warn font-mono text-label-sm uppercase">Tantangan Umum</span>
                  <span className="w-9 h-9 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-bg dark:bg-dark-bg" aria-hidden="true">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                  </span>
                </div>
                <h3 className="font-headline text-headline-md">Penilaian kelompok sering disamaratakan</h3>
                <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                  Pada perkuliahan berbasis proyek, kriteria penilaian kerap tidak terdokumentasi rapi, kontribusi tiap anggota sulit terlihat, umpan balik datang terlambat, dan anggota yang aktif menerima nilai yang sama dengan yang pasif.
                </p>
              </article>

              <article className="nb-card bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-4 h-full">
                <div className="flex items-center justify-between gap-unit-3">
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-label-sm uppercase">Pendekatan GARAP</span>
                  <span className="w-9 h-9 grid place-items-center border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-bg dark:bg-dark-bg text-light-on-surface dark:text-dark-on-surface" aria-hidden="true">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                  </span>
                </div>
                <h3 className="font-headline text-headline-md">Penilaian terstruktur, saling menilai, dan hasil yang adil</h3>
                <p className="font-body text-body-md text-light-muted dark:text-dark-muted">
                  Dosen menyusun kriteria penilaian yang jelas, mahasiswa dapat saling memberi penilaian kontribusi secara anonim di setiap tahap, dan nilai akhir tiap individu tersaji secara transparan.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Bagian alur pembelajaran 4 tahap  */}
        <section id="alur" className="py-unit-12">
          <div className="max-w-[1120px] mx-auto px-unit-6 flex flex-col gap-unit-6">
            <div className="flex flex-col gap-unit-2">
              <span className="inline-flex self-start px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface dark:bg-dark-surface font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">
                Alur Pembelajaran
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-balance">
                Empat tahap dari persiapan hingga nilai akhir
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-unit-4 items-stretch">
              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-3 h-full">
                <div className="flex items-center justify-between gap-unit-2">
                  <span className="nb-shadow-sm w-10 h-10 grid place-items-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-[2px] border-light-line dark:border-dark-line rounded-sm font-mono text-mono-md">01</span>
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">Dosen</span>
                </div>
                <h3 className="font-headline text-headline-sm">Susun Kriteria</h3>
                <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">Buat kriteria dan bobot penilaian proyek, lalu bentuk kelompok mahasiswa.</p>
              </article>

              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-3 h-full">
                <div className="flex items-center justify-between gap-unit-2">
                  <span className="nb-shadow-sm w-10 h-10 grid place-items-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-[2px] border-light-line dark:border-dark-line rounded-sm font-mono text-mono-md">02</span>
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">Dosen</span>
                </div>
                <h3 className="font-headline text-headline-sm">Nilai Kelompok</h3>
                <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">Berikan skor dan catatan perkembangan untuk setiap hasil kerja kelompok.</p>
              </article>

              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-3 h-full">
                <div className="flex items-center justify-between gap-unit-2">
                  <span className="nb-shadow-sm w-10 h-10 grid place-items-center bg-warn text-on-warn border-[2px] border-light-line dark:border-dark-line rounded-sm font-mono text-mono-md">03</span>
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">Mahasiswa</span>
                </div>
                <h3 className="font-headline text-headline-sm">Penilaian Rekan</h3>
                <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">Mahasiswa saling menilai kontribusi rekan satu kelompok secara anonim.</p>
              </article>

              <article className="nb-card bg-light-surface dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 flex flex-col gap-unit-3 h-full">
                <div className="flex items-center justify-between gap-unit-2">
                  <span className="nb-shadow-sm w-10 h-10 grid place-items-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-[2px] border-light-line dark:border-dark-line rounded-sm font-mono text-mono-md">04</span>
                  <span className="inline-flex px-unit-2 py-unit-1 border-[2px] border-light-line dark:border-dark-line rounded-sm bg-light-surface-2 dark:bg-dark-surface-2 font-mono text-label-sm uppercase">Hasil</span>
                </div>
                <h3 className="font-headline text-headline-sm">Nilai Akhir Adil</h3>
                <p className="font-body text-body-sm text-light-muted dark:text-dark-muted">Nilai individu tersaji secara adil sesuai hasil kelompok dan kontribusi masing-masing.</p>
              </article>
            </div>
          </div>
        </section>

        {/* Banner ajakan masuk ke aplikasi */}
        <section className="py-unit-12">
          <div className="max-w-[1120px] mx-auto px-unit-6">
            <div className="nb-card bg-light-header dark:bg-dark-surface border-[3px] border-light-line dark:border-dark-line rounded p-unit-6 lg:p-unit-8 flex flex-col md:flex-row md:items-center justify-between gap-unit-6">
              <div className="flex flex-col gap-unit-2 max-w-prose">
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Siap mengelola proyek kelompok dengan lebih adil?
                </h2>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-muted">
                  Masuk ke GARAP untuk mulai menyusun penilaian atau mengisi evaluasi rekan kelompok Anda.
                </p>
              </div>
              <div className="shrink-0 flex flex-wrap gap-unit-3">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="nb-btn inline-flex items-center justify-center gap-unit-2 min-h-12 px-unit-6 py-unit-3 border-[3px] border-light-line dark:border-dark-line rounded bg-light-surface dark:bg-dark-primary text-light-on-surface dark:text-dark-on-primary font-label text-label-lg no-underline cursor-pointer"
                >
                  <span>Masuk Sekarang</span>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer / Hubungi Kami */}
      <footer id="hubungi-kami" className="border-t-[3px] border-light-line dark:border-dark-line bg-light-bg dark:bg-dark-bg py-unit-12">
        <div className="max-w-[1120px] mx-auto px-unit-6 flex flex-col gap-unit-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-unit-6 items-start">
            <div className="flex flex-col gap-unit-3 md:col-span-2">
              <div className="flex items-center gap-unit-3">
                <span className="nb-shadow-sm w-9 h-9 shrink-0 grid place-items-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-[3px] border-light-line dark:border-dark-line rounded font-headline text-label-sm" aria-hidden="true">
                  GR
                </span>
                <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  GARAP
                </span>
              </div>
              <p className="font-body text-body-sm text-light-muted dark:text-dark-muted max-w-prose">
                Platform pembelajaran berbasis proyek untuk membantu dosen dan mahasiswa berkolaborasi serta menilai kontribusi kelompok secara adil dan transparan.
              </p>
            </div>

            <div className="flex flex-col gap-unit-3 md:items-end">
              <span className="font-mono text-label-sm uppercase text-light-primary-text dark:text-dark-primary-text">Navigasi</span>
              <div className="flex flex-wrap gap-unit-4">
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline cursor-pointer"
                >
                  Beranda
                </a>
                <a
                  href="#tentang"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline"
                >
                  Tentang
                </a>
                <a
                  href="#alur"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline"
                >
                  Alur
                </a>
                <a
                  href="#hubungi-kami"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary-text dark:hover:text-dark-primary-text no-underline"
                >
                  Hubungi Kami
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="font-label text-label-md text-light-primary-text dark:text-dark-primary-text underline bg-transparent border-none cursor-pointer p-0"
                >
                  Masuk
                </button>
              </div>
            </div>
          </div>

          <div className="pt-unit-4 border-t-[2px] border-light-line dark:border-dark-line flex flex-wrap items-center justify-between gap-unit-4">
            <p className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">© 2026 GARAP</p>
            <p className="font-mono text-mono-sm text-light-muted dark:text-dark-muted">Pembelajaran Berbasis Proyek yang Terukur &amp; Adil</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
