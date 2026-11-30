# 🗂️ Sprint Plan — 5 Sprint (Sprint 1 – Sprint 5)
**Proyek:** Pengembangan Sistem Manajemen Pembelajaran Berbasis Proyek dengan Rubrik Penilaian Digital dan Peer Assessment Berbasis Web  
**PM:** Karina Cahyasari | **Versi:** 5.0 (Struktur Resmi 5 Sprint: S1–S5) | **Tanggal:** 24 November 2026

---

## 🏷️ Kategori Jobdesk & Skema Warna

- 🔵 **[Core Developer / Pengembang]**: Fitur utama sistem (Backend, Frontend, Basis Data PostgreSQL, API).
- 🟡 **[Jobdesk QA / Pengujian]**: Tanggung jawab Quality Assurance (Unit test aturan bisnis, Security RBAC, E2E UC-01–UC-07, Concurrency, Walkthrough).
- 🟠 **[Opsional / Pengayaan]**: Fitur pengayaan (*Could* / *Should*) yang non-blocker (umpan balik dosen, reminder, forum tim, ekspor CSV, adjustment manual, kuesioner).

---

## ⚙️ Tech Stack & Strategi Tim

| Komponen | Keputusan Teknis |
|---|---|
| **Backend Framework** | TypeScript + NestJS v12 (Modular Architecture) |
| **Object-Relational Mapping** | MikroORM v6 (`@mikro-orm/postgresql`, `@mikro-orm/migrations`) |
| **Database Relasional** | PostgreSQL 16 (Containerized via Docker) |
| **Frontend Library** | React 19 (Vite 8 + TypeScript) |
| **Desain & Styling** | Tailwind CSS v4 + **Neobrutalism Design System** (Border 3px, Drop Shadow 6px 6px 0, UISI Green Theme) |
| **Testing & Tooling** | Vitest 4, Supertest, Oxlint, Prettier |
| **Branching Git** | `main` (stable), `BE` (jobdesk backend), `FE` (jobdesk frontend) |
| **Eksekusi Dev Lokal** | `npm run dev` (Root concurrently) |

---

## 📊 Ringkasan 5 Sprint (Sprint 1 – Sprint 5)

| Sprint | Jml PB | Total SP | Must | Should | Could | Fitur / Page (Halaman) | Fokus & Tema Sprint |
|:---:|:---:|:---:|:---:|:---:|:---:|---|---|
| **Sprint 1** | 6 PB | **26 SP** | 6 | 0 | 0 | **E01 Login dan Register Page (Dosen & Mahasiswa), dan Homepage** | **Fondasi, Basis Data, Autentikasi & Data Peserta**<br>Setup repo/docker, skema ERD PostgreSQL, data dummy, login/register, RBAC 2 peran (Dosen & Mahasiswa), dan kelola matakuliah/peserta. |
| **Sprint 2** | 14 PB | **57 SP** | 12 | 0 | 2 | *(Akan diinfokan lebih lanjut oleh PO)* | **Kelas, Template, Homepage, Kelompok & Tahapan**<br>Template kelas PBL, homepage peran, 3 metode kelompok (acak/mandiri lock/manual), milestone proyek, upload tugas, dasbor matriks, feedback & reminder. |
| **Sprint 3** | 11 PB | **41 SP** | 10 | 1 | 0 | *(Akan diinfokan lebih lanjut oleh PO)* | **Kolaborasi, Rubrik & Peer Review**<br>Forum diskusi tim, rubrik kustom (bobot 100%), penilaian kelompok, dan modul peer assessment anonim anti-duplikasi (`UNIQUE` constraint). |
| **Sprint 4** | 6 PB | **25 SP** | 3 | 3 | 0 | *(Akan diinfokan lebih lanjut oleh PO)* | **Kalkulasi Nilai Akhir & Pelaporan**<br>Formula faktor pengali kontribusi, nilai individu max 100, review/adjustment dosen, publikasi restricted mhs, dan ekspor CSV progres & nilai. |
| **Sprint 5** | 7 PB | **24 SP** | 5 | 2 | 0 | *(Akan diinfokan lebih lanjut oleh PO)* | **Hardening, Pengujian Mutu (QA) & Validasi Akhir**<br>Web responsif, automated unit test (QA), security test RBAC (QA), E2E test UC-01–07 (QA), concurrency test (QA), walkthrough (QA), kuesioner mhs. |
| **TOTAL** | **44** | **173 SP** | **36** | **6** | **2** | **Semua Fitur Utama Terpetakan** | **12 Epic Utuh (E00–E11) terselesaikan secara solid dalam 5 Sprint.** |

---

## 👥 Matriks Pembagian Beban Kerja

| Kluster Peran | Daftar PB | Jumlah Story | Total Story Points |
|---|---|:---:|:---:|
| 🔵 **Core Development (Dev)** | PB-01 s/d PB-18, PB-22 s/d PB-33, PB-35, PB-38 | **32 Story** | **137 SP** |
| 🟡 **Quality Assurance (Teman QA)** | PB-39, PB-40, PB-41, PB-42, PB-43 | **5 Story** | **19 SP** |
| 🟠 **Fitur Opsional (Enhancement)** | PB-19, PB-20, PB-21, PB-34, PB-36, PB-37, PB-43, PB-44 | **8 Story** | **25 SP** |

---

## 🗺️ Roadmap Alur 5 Sprint

```mermaid
flowchart TD
    subgraph S1["🚀 SPRINT 1: Fondasi, DB & Autentikasi (26 SP)"]
        direction LR
        E00["E00: Repo, DB & Dummy\n(PB-01, PB-02, PB-03 · 11 SP 🔵 Dev)"]
        E01["E01: Auth, Role & Matkul\n(PB-04, PB-05, PB-06 · 15 SP 🔵 Dev)"]
        E00 --> E01
    end

    subgraph S2["🏫 SPRINT 2: Kelas, Kelompok & Progres (57 SP)"]
        direction LR
        E02["E02: Kelas, Template & Homepage\n(PB-07, PB-08, PB-09 · 10 SP 🔵 Dev)"]
        E03["E03: Pembentukan Kelompok\n(PB-10 s/d PB-13 · 17 SP 🔵 Dev)"]
        E04_2["E04: Tahapan, Submit & Dasbor\n(PB-14 s/d PB-20 · 30 SP)"]
        E02 --> E03 --> E04_2
    end

    subgraph S3["⭐ SPRINT 3: Kolaborasi, Rubrik & Peer Review (41 SP)"]
        direction LR
        E05["E05: Forum Diskusi\n(PB-21 · 5 SP 🟠 Opsional)"]
        E06["E06: Rubrik & Nilai Kelompok\n(PB-22 s/d PB-26 · 17 SP 🔵 Dev)"]
        E07["E07: Peer Assessment Anonim\n(PB-27 s/d PB-31 · 19 SP 🔵 Dev)"]
        E05 --- E06 --> E07
    end

    subgraph S4["🏆 SPRINT 4: Nilai Akhir & Pelaporan CSV (25 SP)"]
        direction LR
        E08["E08: Nilai Akhir Individu\n(PB-32 s/d PB-35 · 19 SP)"]
        E09["E09: Ekspor Rekap CSV\n(PB-36, PB-37 · 6 SP 🟠 Opsional)"]
        E08 --> E09
    end

    subgraph S5["🧪 SPRINT 5: Pengujian Mutu (QA) & Validasi (24 SP)"]
        direction LR
        E10["E10: Responsif & Testing QA\n(PB-38 🔵 Dev · PB-39 s/d PB-43 🟡 QA · 22 SP)"]
        E11["E11: Kuesioner Mahasiswa\n(PB-44 · 2 SP 🟠 Opsional)"]
        E10 --- E11
    end

    S1 ==> S2 ==> S3 ==> S4 ==> S5
```

---

## 🚀 SPRINT 1 — Fondasi, Basis Data, Autentikasi & Data Peserta
**Total Beban:** 6 User Stories | **26 Story Points** | **6 Must** | **Semua 🔵 Core Dev**  
**Fitur / Page (Halaman):** `Homepage (Beranda PBL-LMS IF13PP13)`, `Login Akun Lokal (Simulasi Dosen & Mahasiswa)`, `Register Mahasiswa`, dan `Register Dosen`

### Sprint Goal
> Repositori Git (`main`, `BE`, `FE`), konfigurasi Docker dev, dan kerangka web siap dijalankan. Skema basis data relasional PostgreSQL MikroORM dirancang bersih dan terstruktur untuk mendukung anonimitas. Tersedia data sintetis, autentikasi login/register terenkripsi, penegakan hak akses 2 peran (Dosen & Mahasiswa), dan dosen dapat mengelola mata kuliah serta mendaftarkan mahasiswa melalui kode kelas.

### Backlog Sprint 1
| ID | Epic | User Story | Role | SP | Pri. | Kat. | Ref PRD | Acceptance Criteria | Catatan |
|---|---|---|---|:---:|:---:|:---:|---|---|---|
| **PB-01** | E00 | Sebagai pengguna, saya ingin menyiapkan repositori, struktur proyek, dan lingkungan dev/staging agar saya dapat bekerja terkoordinasi. | Tim Dev | 3 | M | 🔵 Dev | — | - Repositori dan branching strategy (`main`, `BE`, `FE`) tersedia<br>- Aplikasi kerangka (web responsif) dapat dijalankan via root `npm run dev`<br>- README berisi cara setup lengkap | Tech stack: NestJS + React Vite + PostgreSQL + MikroORM |
| **PB-02** | E00 | Sebagai pengguna saya ingin agar data saya tersimpan secara terstruktur dan tidak tertukar dengan yang lain. | Tim Dev | 5 | M | 🔵 Dev | FR-01 s/d FR-09 | - ERD disetujui seluruh anggota<br>- Migrasi basis data berjalan dari nol tanpa error<br>- Relasi mendukung anonimitas peer assessment | *Ini database* |
| **PB-03** | E00 | Sebagai pengguna saya tidak ingin data saya tersebar hanya karna pengetesan aplikasi, jadi saya harap pengetesan aplikasi ini menggunakan data dummy yang dibuat buat oleh pengembang. | Tim Dev | 3 | M | 🔵 Dev | Bagian G | - Seed script dapat dijalankan berulang<br>- Bebas dari nama/NIM/nilai nyata pada data uji | *Ini data dummy* |
| **PB-04** | E01 | Sebagai pengguna, saya ingin login dengan autentikasi lokal terenkripsi agar akun saya aman. | Semua | 5 | M | 🔵 Dev | Bagian C; NFR-01 | - Kata sandi disimpan ter-hash (Argon2/Bcrypt)<br>- Kredensial salah ditolak dengan pesan umum<br>- Sesi berakhir saat logout | *Login register* |
| **PB-05** | E01 | Sebagai pengguna saya tidak ingin memiliki hak akses yg bukan milik saya, saya ingin peran saya ditentukan secara valid oleh sistem. | Semua | 5 | M | 🔵 Dev | NFR-01 | - Mahasiswa tidak dapat mengakses halaman/endpoint dosen<br>- Hanya dosen yang dapat memasukkan/mengubah nilai<br>- Mahasiswa hanya melihat data kelompok dan nilainya sendiri | *Role* |
| **PB-06** | E01 | Sebagai Dosen, saya ingin mengelola data mata kuliah dan mendaftarkan mahasiswa ke kelas agar daftar peserta kelas tersedia untuk pembentukan kelompok. | Dosen | 5 | M | 🔵 Dev | Bagian C; UC-02 | - Dosen dapat membuat data mata kuliah<br>- Mahasiswa dapat didaftarkan ke kelas (kode per-matkul oleh dosen)<br>- Daftar peserta tampil di sisi dosen | Impor CSV adalah usulan |

---

## 🏫 SPRINT 2 — Pengelolaan Kelas, Kelompok & Progres
**Total Beban:** 14 User Stories | **57 Story Points** | **12 Must, 2 Could** | **12 🔵 Dev, 2 🟠 Opsional**  
**Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*

### Sprint Goal
> Dosen dapat membuat kelas baru dengan opsi simpan template, memilih template yang ada, memiliki homepage per peran (Dosen vs Mahasiswa), membagi kelompok dengan 3 metode (acak, mandiri dengan proteksi *race condition*, dan manual), mengelola tahapan proyek, upload tugas perwakilan, dasbor matriks dosen, serta fitur umpan balik & pengingat deadline.

### Backlog Sprint 2
| ID | Epic | User Story | Role | SP | Pri. | Kat. | Ref PRD | Acceptance Criteria | Catatan |
|---|---|---|---|:---:|:---:|:---:|---|---|---|
| **PB-07** | E02 | Sebagai dosen, saya ingin membuat kelas baru agar dapat menjalankan proyek pada mata kuliah saya. dan saya ingin pilihan apakah menyimpan kelas terssebut (beserta rubrik, peer assessment, timeline dan variable lain) sebagai template atau tidak. | Dosen | 3 | M | 🔵 Dev | FR-01; UC-01 | - Dosen dapat mengisi nama kelas dan memilih mata kuliah<br>- Kelas tersimpan dan tampil di daftar kelas dosen | Opsi simpan template |
| **PB-08** | E02 | Sebagai dosen, saya ingin memilih template yang sudah saya save tadi. | Dosen | 5 | M | 🔵 Dev | FR-01; UC-01 | - Given dosen di halaman inisiasi kelas, When memilih Project-Based Template, Then kelas proyek terbentuk dengan workflow aktif<br>- Templat menyediakan tahapan awal yang dapat diubah | Inisiasi dari template |
| **PB-09** | E02 | Sebagai pengguna saya ingin punya homepage yg menampilkan kelas (jika dosen, menampilkan daftar kelas yg kita buat, dan jika mahasiswa menampilkan kelas apa yg kita ikuti). | Semua | 2 | M | 🔵 Dev | FR-01; UC-01 | - View pada homepage menampilkan kelas yg dibuat dosen (jika role = dosen)<br>- View pada homepage menampilkan kelas apa saja yg diikuti mahasiswa (jika role = mahasiswa) | *Homepage per peran* |
| **PB-10** | E03 | Sebagai dosen, saya ingin sistem mengacak mahasiswa ke dalam kelompok agar pembagian merata tanpa kerja manual. | Dosen | 5 | M | 🔵 Dev | FR-02; UC-02 | - Given daftar mahasiswa, When dosen memilih randomize dengan batas $N$, Then mahasiswa terdistribusi merata otomatis<br>- Tidak ada mahasiswa di lebih dari satu kelompok | Randomize otomatis |
| **PB-11** | E03 | Sebagai mahasiswa, saya ingin memilih slot kelompok yang belum penuh agar dapat membentuk tim secara mandiri. | Mhs | 5 | M | 🔵 Dev | FR-02; UC-02 | - Given slot dibuka dosen, When mahasiswa memilih slot belum penuh, Then terdaftar dan terkunci dari slot lain<br>- Slot penuh ditolak, aman dari race condition (*lock*) | Concurrency lock |
| **PB-12** | E03 | Sebagai dosen, saya ingin menempatkan dan memindahkan mahasiswa ke kelompok secara manual agar dapat mengatur kasus khusus. | Dosen | 5 | M | 🔵 Dev | FR-02; UC-02 | - Dosen dapat menetapkan dan memindahkan anggota manual<br>- Perubahan langsung tercermin pada daftar kelompok | Manual assign |
| **PB-13** | E03 | Sebagai mahasiswa, saya ingin melihat kelompok dan daftar anggota saya agar tahu dengan siapa saya bekerja. | Mhs | 2 | M | 🔵 Dev | FR-02; NFR-01 | - Mahasiswa melihat nama kelompok dan anggotanya<br>- Tidak dapat melihat detail kelompok lain | Restricted team view |
| **PB-14** | E04 | Sebagai dosen, saya ingin menambah tahapan proyek (milestone) beserta tenggat waktu agar alur pengerjaan terstruktur. | Dosen | 5 | M | 🔵 Dev | FR-03; UC-01 | - Tahapan wajib memiliki nama dan tenggat valid<br>- Minimal satu tahapan agar kelas dapat diaktifkan | Milestone awal |
| **PB-15** | E04 | Sebagai dosen, saya ingin mengubah, menghapus, dan mengurutkan tahapan agar alur dapat disesuaikan. | Dosen | 3 | M | 🔵 Dev | FR-03 | - Tahapan dapat diedit dan diurutkan<br>- Penghapusan tahapan yang sudah memiliki pengumpulan meminta konfirmasi | Reorder & CRUD |
| **PB-16** | E04 | Sebagai perwakilan kelompok, saya ingin mengunggah berkas atau tautan luaran per tahapan agar progres kelompok tercatat. | Mhs | 5 | M | 🔵 Dev | FR-04; UC-03 | - Given tahapan aktif, When perwakilan mengunggah berkas/tautan, Then status menjadi Submitted<br>- Pembaruan langsung terlihat di dasbor dosen | Upload luaran tugas |
| **PB-17** | E04 | Sebagai dosen, saya ingin status tiap tahapan terhitung otomatis (belum dikumpulkan, Submitted, terlambat) agar status selalu akurat. | Dosen | 3 | M | 🔵 Dev | FR-04; UC-03 | - Status berubah mengikuti pengumpulan dan tenggat<br>- Pengumpulan setelah tenggat ditandai terlambat | Auto status |
| **PB-18** | E04 | Sebagai dosen, saya ingin dasbor pemantauan yang menampilkan status tiap kelompok per tahapan agar saya dapat memantau perkembangan secara transparan. | Dosen | 8 | M | 🔵 Dev | FR-04; UC-03 | - Dasbor menampilkan matriks kelompok × tahapan beserta statusnya<br>- Data akurat dan dapat difilter per tahapan | Matriks monitoring |
| **PB-19** | E04 | Sebagai dosen, saya ingin memberi komentar umpan balik pada pengumpulan kelompok agar umpan balik tidak terlambat. | Dosen | 3 | C | 🟠 Opsional | Bagian B | - Dosen dapat menulis komentar pada submission tugas<br>- Kelompok dapat membaca komentar | Umpan balik dosen |
| **PB-20** | E04 | Sebagai mahasiswa, saya ingin pengingat sebelum tenggat tahapan agar tidak terlambat mengumpulkan. | Mhs | 3 | C | 🟠 Opsional | FR-03 | - Pengingat visual tampil di dasbor mahasiswa saat tenggat mendekat | Pengingat deadline |

---

## ⭐ SPRINT 3 — Kolaborasi, Rubrik & Peer Review
**Total Beban:** 11 User Stories | **41 Story Points** | **10 Must, 1 Should** | **10 🔵 Dev, 1 🟠 Opsional**  
**Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*

### Sprint Goal
> Tim mahasiswa memiliki forum diskusi khusus. Dosen dapat membuat rubrik kustom (validasi bobot 100%), menilai kelompok per kriteria rubrik, dan mengonfirmasi nilai. Mahasiswa mengisi peer assessment rekan tim secara jujur dan anonim, sistem menolak penilaian diri sendiri/luar kelompok, dan proteksi database menjamin idempoten tanpa duplikasi data.

### Backlog Sprint 3
| ID | Epic | User Story | Role | SP | Pri. | Kat. | Ref PRD | Acceptance Criteria | Catatan |
|---|---|---|---|:---:|:---:|:---:|---|---|---|
| **PB-21** | E05 | Sebagai anggota kelompok, saya ingin forum diskusi khusus kelompok (posting dan balasan) agar koordinasi pengerjaan terpusat. | Mhs | 5 | S | 🟠 Opsional | FR-05 | - Hanya anggota kelompok dan dosen yang dapat membaca/menulis<br>- Posting dan balasan tampil berurutan waktu | Forum internal tim |
| **PB-22** | E06 | Sebagai dosen, saya ingin membuat rubrik kustom (kriteria, bobot persen, skala deskripsi) agar penilaian sesuai proyek. | Dosen | 5 | M | 🔵 Dev | FR-06; UC-04 | - Dosen dapat menambah/mengubah/menghapus kriteria<br>- Setiap kriteria memiliki bobot dan deskripsi tiap level skala | Builder rubrik |
| **PB-23** | E06 | Sebagai dosen, saya ingin sistem menolak rubrik yang total bobotnya bukan 100% agar rubrik valid. | Dosen | 2 | M | 🔵 Dev | FR-06; UC-04 | - Given formulir rubrik, When total bobot tepat 100%, Then rubrik tersimpan<br>- Jika tidak 100%, penyimpanan ditolak dan muncul peringatan | Validasi bobot 100% |
| **PB-24** | E06 | Sebagai dosen, saya ingin memilih kelompok dan tahapan lalu mengisi skor per kriteria rubrik agar luaran kelompok dinilai rinci. | Dosen | 5 | M | 🔵 Dev | FR-07; UC-05; NFR-01; NFR-02 | - Skor di luar rentang skala ditolak<br>- Hanya dosen yang dapat mengisi dan mengubah skor | Input skor rubrik |
| **PB-25** | E06 | Sebagai dosen, saya ingin nilai total kelompok dihitung otomatis sesuai bobot agar hasil konsisten. | Dosen | 3 | M | 🔵 Dev | FR-07; UC-05; NFR-03 | - Nilai total = $\sum(\text{skor} \times \text{bobot})$<br>- Data yang sama selalu menghasilkan nilai yang sama | Nilai deterministik |
| **PB-26** | E06 | Sebagai dosen, saya ingin mengonfirmasi (finalisasi) nilai kelompok agar nilai siap dipakai untuk perhitungan akhir. | Dosen | 2 | M | 🔵 Dev | FR-07; UC-05 | - Nilai terkonfirmasi ditandai dan terkunci<br>- Perubahan setelah konfirmasi hanya oleh dosen dan tercatat | Finalisasi nilai |
| **PB-27** | E07 | Sebagai dosen, saya ingin membuka dan menutup periode peer assessment agar pengisian terjadwal. | Dosen | 3 | M | 🔵 Dev | FR-08; UC-06; UC-07 | - Periode memiliki status aktif/tutup<br>- Pengisian di luar periode ditolak | Penjadwalan periode |
| **PB-28** | E07 | Sebagai mahasiswa, saya ingin menilai kontribusi seluruh rekan satu kelompok agar kontribusi tiap anggota terukur. | Mhs | 5 | M | 🔵 Dev | FR-08; UC-06; NFR-02 | - Given periode aktif, When mengirim skor untuk seluruh rekan, Then penilaian tersimpan<br>- Skor harus dalam rentang skala valid | Form peer rating |
| **PB-29** | E07 | Sebagai mahasiswa saya merasa tidak perlu menilai diri sendiri, dan saya juga tidak ingin teman saya menilai dirinya sendiri. saya juga merasa tidak memiliki hak untuk menilai kelompok lain. | Mhs | 3 | M | 🔵 Dev | FR-08; UC-06 | - Percobaan menilai diri sendiri ditolak sistem<br>- Percobaan menilai anggota kelompok lain ditolak sistem | Anti self-rating & cross-group |
| **PB-30** | E07 | Sebagai dosen saya tidak ingin mahasiswa saya menilai anggota kelompoknya lebih dari 1 kali, karna saya ingin menghindari penilaian secara bias dan penilaian ganda. | Dosen | 5 | M | 🔵 Dev | FR-08; UC-06; NFR-03 | - Pengiriman kedua ditolak atau diabaikan (idempoten)<br>- Dijamin di level basis data (`UNIQUE constraint`), bukan hanya UI | Anti double submit |
| **PB-31** | E07 | Sebagai mahasiswa, saya ingin identitas saya sebagai penilai tidak terlihat oleh yang dinilai agar saya dapat menilai jujur. | Mhs | 3 | M | 🔵 Dev | FR-08; NFR-01; UC-06 | - Identitas pemberi nilai tidak tampil di UI bagi anggota yang dinilai<br>- Respons API untuk mahasiswa tidak memuat identitas penilai | Anonimitas API |

---

## 🏆 SPRINT 4 — Kalkulasi Nilai Akhir & Pelaporan
**Total Beban:** 6 User Stories | **25 Story Points** | **3 Must, 3 Should** | **3 🔵 Dev, 3 🟠 Opsional**  
**Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*

### Sprint Goal
> Sistem mengkalkulasi nilai akhir individu otomatis dengan batas maksimal 100 sesuai regulasi nasional. Dosen dapat meninjau/menyesuaikan nilai secara manual, mempublikasikan nilai restricted ke mahasiswa, serta mengekspor data rekapitulasi progres dan nilai akademik ke format CSV.

### Backlog Sprint 4
| ID | Epic | User Story | Role | SP | Pri. | Kat. | Ref PRD | Acceptance Criteria | Catatan |
|---|---|---|---|:---:|:---:|:---:|---|---|---|
| **PB-32** | E08 | Sebagai dosen, saya ingin mengatur formula dan batas faktor pengali kontribusi agar pengaruh peer assessment terkendali. | Dosen | 3 | M | 🔵 Dev | FR-09; Bagian C; Bagian G | - Parameter (mis. batas bawah/atas faktor) dapat dikonfigurasi dosen<br>- Validasi parameter masuk akal | Batas pengali |
| **PB-33** | E08 | Sebagai dosen saya ingin nilai maksimalnya hanya 100 sesuai dengan regulasi di indonesia saat ini, dan saya ingin perhitungan untuk nilai tersebut dihitung secara otomatis dan adil oleh sistem. | Dosen | 8 | M | 🔵 Dev | FR-09; UC-07; NFR-03 | - Nilai individu maksimal 100<br>- Data yang sama selalu menghasilkan nilai yang sama<br>- Skor peer assessment dari diri sendiri dikecualikan | Nilai max 100 otomatis |
| **PB-34** | E08 | Sebagai dosen, saya ingin meninjau dan menyesuaikan rekomendasi nilai individu sebelum dipublikasikan agar penyalahgunaan peer assessment dapat dikoreksi. | Dosen | 3 | S | 🟠 Opsional | FR-09; Bagian G | - Dosen dapat melihat rekomendasi beserta komponennya<br>- Penyesuaian oleh dosen tercatat riwayatnya | Override adjustment dosen |
| **PB-35** | E08 | Sebagai dosen, saya ingin menutup periode evaluasi dan mempublikasikan nilai akhir; mahasiswa hanya melihat nilainya sendiri tanpa detail pemberi nilai. | Dosen | 5 | M | 🔵 Dev | FR-09; UC-07; NFR-01 | - Nilai baru tampil di akun mahasiswa setelah dipublikasikan<br>- Mahasiswa hanya melihat nilai dirinya sendiri | Publikasi restricted |
| **PB-36** | E09 | Sebagai dosen, saya ingin mengekspor rekap progres kelompok ke CSV/spreadsheet agar mudah diarsipkan. | Dosen | 3 | S | 🟠 Opsional | FR-10 | - File CSV memuat kelompok, tahapan, status, dan waktu pengumpulan<br>- Hanya dapat diunduh oleh dosen | Ekspor progres CSV |
| **PB-37** | E09 | Sebagai dosen, saya ingin mengekspor nilai akhir kelompok dan individu ke CSV/spreadsheet agar mudah diunggah ke sistem akademik. | Dosen | 3 | S | 🟠 Opsional | FR-10 | - File CSV memuat nilai kelompok dan nilai individu<br>- Angka pada ekspor sama persis dengan di database | Ekspor nilai CSV |

---

## 🧪 SPRINT 5 — Hardening, Pengujian Mutu (QA) & Validasi Akhir
**Total Beban:** 7 User Stories | **24 Story Points** | **5 Must, 2 Should** | **1 🔵 Dev, 5 🟡 QA, 1 🟠 Opsional**  
**Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*

### Sprint Goal
> Sistem web responsif di layar laptop dan ponsel. Seluruh pengujian mutu otomatis dan manual diselesaikan oleh tim QA (unit test aturan bisnis, security RBAC, E2E UC-01–07, concurrency race condition, dan walkthrough usability antarmuka), serta kuesioner mahasiswa selesai direkapitulasi.

### Backlog Sprint 5
| ID | Epic | User Story | Role | SP | Pri. | Kat. | Ref PRD | Acceptance Criteria | Catatan |
|---|---|---|---|:---:|:---:|:---:|---|---|---|
| **PB-38** | E10 | Sebagai pengguna, saya ingin antarmuka web responsif agar dapat dipakai di laptop maupun ponsel. | Semua | 3 | M | 🔵 Dev | Bagian C | - Halaman utama rapi dan fungsional di layar ponsel dan desktop<br>- Tidak ada aplikasi native (out of scope) | Web responsif |
| **PB-39** | E10 | Sebagai tim QA, saya ingin unit test aturan bisnis (rentang skor, batas faktor, penolakan duplikasi, total bobot 100%) agar logika inti terjamin. | Tim QA | 5 | M | 🟡 QA | Bagian G; NFR-03 | - Seluruh aturan bisnis utama memiliki automated unit test<br>- Test berjalan sukses di lingkungan CI/CD lokal | *Jobdesk QA* |
| **PB-40** | E10 | Sebagai tim QA, saya ingin menguji hak akses per peran agar pelanggaran akses tertangkap. | Tim QA | 3 | M | 🟡 QA | NFR-01; Bagian G | - Matriks peran × fitur diuji<br>- Mahasiswa tidak dapat mengakses fitur/endpoint dosen | *Jobdesk QA* |
| **PB-41** | E10 | Sebagai tim QA, saya ingin menguji alur UC-01 sampai UC-07 secara end-to-end agar semua acceptance criteria terpenuhi. | Tim QA | 5 | M | 🟡 QA | UC-01 s/d UC-07 | - Setiap UC memiliki skenario uji dan hasil terdokumentasi<br>- Semua acceptance criteria UC dinyatakan lulus | *Jobdesk QA* |
| **PB-42** | E10 | Sebagai tim QA, saya ingin menguji pengiriman ganda dan bersamaan (double-click, dua pengguna sekaligus) agar tidak ada data ganda atau slot kelebihan. | Tim QA | 3 | M | 🟡 QA | NFR-03; UC-02; UC-06 | - Peer assessment dan self-enroll aman terhadap race condition<br>- Hasil perhitungan deterministik | *Jobdesk QA* |
| **PB-43** | E10 | Sebagai tim, kami ingin walkthrough antarmuka dengan mahasiswa sukarela agar kemudahan penggunaan terbukti. | Tim QA | 3 | S | 🟡 QA / 🟠 | NFR-02; Bagian G | - Dosen dapat menilai kelompok & mahasiswa dapat mengisi peer assessment tanpa bantuan teknis<br>- Temuan usability dicatat dan diprioritaskan | *Walkthrough usability* |
| **PB-44** | E11 | Sebagai tim, kami ingin menyebarkan kuesioner anonim kepada mahasiswa Informatika agar masalah penilaian proyek kelompok terbukti. | Tim Dev | 2 | S | 🟠 Opsional | Bagian G | - Kuesioner sukarela dan bersifat anonim<br>- Hanya laporan data agregat yang dipublikasikan | Kuesioner mhs |

---

## 🔍 Matriks Keterlacakan Kebutuhan PRD → Backlog

| ID PRD | Kebutuhan Utama | Pri. | Jml Story | Pemetaan ID User Story |
|---|---|:---:|:---:|---|
| **FR-01** | Pembuatan kelas dengan templat proyek | M | 4 | PB-02, PB-07, PB-08, PB-09 |
| **FR-02** | Pembentukan kelompok (acak/mandiri/manual) | M | 5 | PB-02, PB-10, PB-11, PB-12, PB-13 |
| **FR-03** | Konfigurasi tahapan (milestone) & tenggat | M | 4 | PB-02, PB-14, PB-15, PB-20 |
| **FR-04** | Dasbor pemantauan progres luaran | M | 4 | PB-02, PB-16, PB-17, PB-18 |
| **FR-05** | Diskusi/kolaborasi per kelompok | S | 2 | PB-02, PB-21 |
| **FR-06** | Rubrik kustom (kriteria, bobot, skala) | M | 3 | PB-02, PB-22, PB-23 |
| **FR-07** | Penilaian luaran kelompok berbasis rubrik | M | 4 | PB-02, PB-24, PB-25, PB-26 |
| **FR-08** | Modul peer assessment (anonim, anti-duplikasi) | M | 6 | PB-02, PB-27, PB-28, PB-29, PB-30, PB-31 |
| **FR-09** | Kalkulasi nilai akhir individu | M | 5 | PB-02, PB-32, PB-33, PB-34, PB-35 |
| **FR-10** | Ekspor rekap ke spreadsheet/CSV | S | 2 | PB-36, PB-37 |
| **NFR-01**| Keamanan & hak akses peran | — | 7 | PB-04, PB-05, PB-13, PB-24, PB-31, PB-35, PB-40 |
| **NFR-02**| Kemudahan penggunaan (*Usability*) | — | 3 | PB-24, PB-28, PB-43 |
| **NFR-03**| Keandalan (anti-ganda, deterministik) | — | 5 | PB-25, PB-30, PB-33, PB-39, PB-42 |
| **UC-01** | Inisiasi kelas & tahapan | — | 4 | PB-07, PB-08, PB-14, PB-41 |
| **UC-02** | Pembentukan kelompok | — | 7 | PB-06, PB-09, PB-10, PB-11, PB-12, PB-41, PB-42 |
| **UC-03** | Penyerahan & pemantauan progres | — | 4 | PB-16, PB-17, PB-18, PB-41 |
| **UC-04** | Kustomisasi rubrik | — | 3 | PB-22, PB-23, PB-41 |
| **UC-05** | Penilaian luaran kelompok | — | 4 | PB-24, PB-25, PB-26, PB-41 |
| **UC-06** | Pengisian peer assessment | — | 7 | PB-27, PB-28, PB-29, PB-30, PB-31, PB-41, PB-42 |
| **UC-07** | Perhitungan & publikasi nilai akhir | — | 4 | PB-27, PB-33, PB-35, PB-41 |
