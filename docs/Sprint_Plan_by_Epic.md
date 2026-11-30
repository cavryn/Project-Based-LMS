# 🗂️ Sprint Plan per Epic (Sprint 1 – Sprint 5)
**Proyek:** Pengembangan Sistem Manajemen Pembelajaran Berbasis Proyek dengan Rubrik Penilaian Digital dan Peer Assessment Berbasis Web  
**PM:** Karina Cahyasari | **Versi:** 5.0 (Struktur Resmi 5 Sprint: S1–S5) | **Tanggal:** 24 November 2026

---

## 🏷️ Keterangan Kategori Pekerjaan
- 🔵 **[Dev]** : Core Developer (Backend, Frontend, Basis Data, Integrasi API)
- 🟡 **[QA]** : Jobdesk Rekan Tim sebagai Quality Assurance & Testing
- 🟠 **[Opsional]** : Fitur Pengayaan / Opsional (*Could* / *Should*)

---

## 📊 Pemetaan 12 Epic ke dalam 5 Sprint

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

## 🚀 SPRINT 1 (26 SP) — Fondasi, Basis Data, Autentikasi & Data Peserta
> **Fitur / Page (Halaman):** **E01 Login dan Register Page (Dosen & Mahasiswa), dan Homepage**
- **PB-01 (3 SP, Must · E00 · 🔵 Dev)**: Setup repositori Git (`main`, `BE`, `FE`), Docker dev, root `npm run dev` via `concurrently`, README.
- **PB-02 (5 SP, Must · E00 · 🔵 Dev)**: Desain ERD & skema basis data MikroORM di PostgreSQL, migrasi bersih nol error, relasi mendukung anonimitas. *(Database)*
- **PB-03 (3 SP, Must · E00 · 🔵 Dev)**: Seed script data dummy/sintetis (mata kuliah fiktif, dosen, kelompok, nama & NIM acak). *(Data dummy)*
- **PB-04 (5 SP, Must · E01 · 🔵 Dev)**: Autentikasi lokal terenkripsi (hash password Argon2/Bcrypt, proteksi login, logout). *(Login register)*
- **PB-05 (5 SP, Must · E01 · 🔵 Dev)**: Diferensiasi hak akses dua peran (Dosen & Mahasiswa) via NestJS RolesGuard. *(Role)*
- **PB-06 (5 SP, Must · E01 · 🔵 Dev)**: Dosen mengelola data mata kuliah dan mendaftarkan mahasiswa melalui kode kelas.

---

## 🏫 SPRINT 2 (57 SP) — Kelas, Kelompok, Homepage & Tahapan
> **Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*
- **PB-07 (3 SP, Must · E02 · 🔵 Dev)**: Dosen membuat kelas baru dengan opsi menyimpan sebagai template.
- **PB-08 (5 SP, Must · E02 · 🔵 Dev)**: Dosen memilih template yang sudah disimpan untuk inisiasi kelas proyek.
- **PB-09 (2 SP, Must · E02 · 🔵 Dev)**: Homepage dengan tampilan daftar kelas dinamis per peran (Dosen vs Mahasiswa).
- **PB-10 (5 SP, Must · E03 · 🔵 Dev)**: Algoritma pembagian kelompok acak (randomized distribution) otomatis merata.
- **PB-11 (5 SP, Must · E03 · 🔵 Dev)**: Mahasiswa memilih slot mandiri (self-enroll) aman dari *race condition* (database concurrency lock).
- **PB-12 (5 SP, Must · E03 · 🔵 Dev)**: Dosen mengatur dan memindahkan mahasiswa antar-kelompok secara manual.
- **PB-13 (2 SP, Must · E03 · 🔵 Dev)**: Mahasiswa melihat daftar rekan satu kelompoknya (terisolasi dari detail tim lain).
- **PB-14 (5 SP, Must · E04 · 🔵 Dev)**: Dosen menambah tahapan proyek (milestone) dengan tenggat waktu valid.
- **PB-15 (3 SP, Must · E04 · 🔵 Dev)**: Dosen mengubah, menghapus, dan menata urutan tahapan (reordering).
- **PB-16 (5 SP, Must · E04 · 🔵 Dev)**: Perwakilan kelompok upload berkas atau tautan laporan per tahapan.
- **PB-17 (3 SP, Must · E04 · 🔵 Dev)**: Kalkulasi status pengumpulan otomatis (Belum Dikumpulkan, Submitted, Terlambat).
- **PB-18 (8 SP, Must · E04 · 🔵 Dev)**: Dasbor pemantauan dosen berbentuk matriks (Kelompok × Tahapan) dengan filter cepat.
- **PB-19 (3 SP, Could · E04 · 🟠 Opsional)**: Dosen memberi catatan/komentar umpan balik pada submission tugas.
- **PB-20 (3 SP, Could · E04 · 🟠 Opsional)**: Pengingat deadline visual di dasbor mahasiswa saat tenggat mendekat.

---

## ⭐ SPRINT 3 (41 SP) — Kolaborasi, Rubrik & Peer Review
> **Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*
- **PB-21 (5 SP, Should · E05 · 🟠 Opsional)**: Forum diskusi internal kelompok (posting & balasan kronologis untuk tim dan dosen).
- **PB-22 (5 SP, Must · E06 · 🔵 Dev)**: Dosen membuat rubrik kustom (kriteria, bobot persen, skala level deskripsi).
- **PB-23 (2 SP, Must · E06 · 🔵 Dev)**: Validasi ketat total bobot rubrik wajib tepat 100% sebelum disimpan.
- **PB-24 (5 SP, Must · E06 · 🔵 Dev)**: Dosen memilih kelompok & tahapan lalu mengisi skor per kriteria rubrik.
- **PB-25 (3 SP, Must · E06 · 🔵 Dev)**: Nilai total kelompok dihitung otomatis secara deterministik $\sum(\text{skor} \times \text{bobot})$.
- **PB-26 (2 SP, Must · E06 · 🔵 Dev)**: Konfirmasi dan finalisasi nilai kelompok oleh dosen (audit trail).
- **PB-27 (3 SP, Must · E07 · 🔵 Dev)**: Dosen membuka dan menutup periode peer assessment.
- **PB-28 (5 SP, Must · E07 · 🔵 Dev)**: Mahasiswa menilai kontribusi seluruh rekan sekelompok dalam rentang skor valid.
- **PB-29 (3 SP, Must · E07 · 🔵 Dev)**: Guard sistem menolak penilaian diri sendiri (*self-rating*) dan antar-kelompok lain.
- **PB-30 (5 SP, Must · E07 · 🔵 Dev)**: Proteksi idempotensi database (`UNIQUE CONSTRAINT`) mencegah pengiriman ganda.
- **PB-31 (3 SP, Must · E07 · 🔵 Dev)**: Jaminan kerahasiaan identitas penilai (anonim) dan sanitasi response payload API.

---

## 🏆 SPRINT 4 (25 SP) — Kalkulasi Nilai Akhir & Pelaporan
> **Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*
- **PB-32 (3 SP, Must · E08 · 🔵 Dev)**: Dosen mengatur konfigurasi formula dan ambang batas faktor pengali kontribusi.
- **PB-33 (8 SP, Must · E08 · 🔵 Dev)**: Kalkulasi otomatis nilai akhir individu (maksimal 100 sesuai regulasi nasional):
  $$\text{Nilai Individu} = \min(100, \; \text{Nilai Kelompok} \times \text{Faktor Kontribusi})$$
- **PB-34 (3 SP, Should · E08 · 🟠 Opsional)**: Dosen meninjau breakdown nilai dan dapat menyesuaikan (*override*) sebelum rilis.
- **PB-35 (5 SP, Must · E08 · 🔵 Dev)**: Publikasi nilai akhir; mahasiswa hanya melihat nilai miliknya sendiri.
- **PB-36 (3 SP, Should · E09 · 🟠 Opsional)**: Dosen mengekspor rekap progres pengumpulan kelompok ke format CSV.
- **PB-37 (3 SP, Should · E09 · 🟠 Opsional)**: Dosen mengekspor rekap nilai kelompok dan nilai akhir individu ke format CSV.

---

## 🧪 SPRINT 5 (24 SP) — Hardening, Pengujian Mutu (QA) & Validasi Akhir
> **Fitur / Page (Halaman):** *(Akan diinfokan lebih lanjut oleh Product Owner / User)*
- **PB-38 (3 SP, Must · E10 · 🔵 Dev)**: Antarmuka web responsif di layar laptop dan ponsel.
- **PB-39 (5 SP, Must · E10 · 🟡 QA)**: Automated unit testing aturan bisnis kritis (rubrik 100%, rumus nilai individu, anti-duplikasi).
- **PB-40 (3 SP, Must · E10 · 🟡 QA)**: Pengujian otorisasi dan hak akses matriks peran (RBAC Security Test).
- **PB-41 (5 SP, Must · E10 · 🟡 QA)**: Pengujian End-to-End (E2E) seluruh alur skenario UC-01 s/d UC-07.
- **PB-42 (3 SP, Must · E10 · 🟡 QA)**: Pengujian *race condition* dan *double-click submission* pada self-enroll & peer assessment.
- **PB-43 (3 SP, Should · E10 · 🟡 QA / 🟠 Opsional)**: Sesi walkthrough usability antarmuka dengan dosen dan mahasiswa sukarela.
- **PB-44 (2 SP, Should · E11 · 🟠 Opsional)**: Menyebarkan kuesioner anonim kepada mahasiswa Informatika.
