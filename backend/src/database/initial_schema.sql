-- =========================================================================
-- PBL-LMS: Initial Database Schema (PostgreSQL 16)
-- Target Features: Homepage, Login Page, Register Page (PB-04, PB-05, PB-07, PB-08, PB-09)
-- Architecture: Universal / Zero-Admin (Self-Service with Class Codes)
-- =========================================================================

-- Enable pgcrypto / uuid extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS TABLE
-- Handles authentication for both Dosen and Mahasiswa
CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "name" varchar(255) NOT NULL,
  "email" varchar(255) NOT NULL,
  "password" varchar(255) NOT NULL,
  "role" varchar(20) NOT NULL,
  "identifier" varchar(50) NOT NULL,
  "institution" varchar(255) NULL,
  "study_program" varchar(255) NULL,
  "phone" varchar(30) NULL,
  "foto" varchar(255) NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "users_email_unique" UNIQUE ("email"),
  CONSTRAINT "users_role_check" CHECK ("role" IN ('dosen', 'mahasiswa'))
);

CREATE INDEX IF NOT EXISTS "users_identifier_index" ON "users" ("identifier");
CREATE INDEX IF NOT EXISTS "users_role_index" ON "users" ("role");

-- 2. COURSES TABLE
-- Master Mata Kuliah PBL
CREATE TABLE IF NOT EXISTS "courses" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "code" varchar(50) NOT NULL,
  "name" varchar(255) NOT NULL,
  "description" text NULL,
  "sks" smallint NOT NULL DEFAULT 3,
  "creator_id" uuid NOT NULL,
  CONSTRAINT "courses_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "courses_creator_id_foreign" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "courses_code_index" ON "courses" ("code");
CREATE INDEX IF NOT EXISTS "courses_creator_id_index" ON "courses" ("creator_id");

-- 3. CLASSES TABLE
-- Kelas Pembelajaran Berbasis Proyek (PBL Class Room)
CREATE TABLE IF NOT EXISTS "classes" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "course_id" uuid NOT NULL,
  "lecturer_id" uuid NOT NULL,
  "name" varchar(100) NOT NULL,
  "academic_year" varchar(20) NULL,
  "semester" varchar(20) NULL,
  "class_code" varchar(12) NOT NULL,
  "description" text NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  CONSTRAINT "classes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "classes_class_code_unique" UNIQUE ("class_code"),
  CONSTRAINT "classes_course_id_foreign" FOREIGN KEY ("course_id") REFERENCES "courses" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "classes_lecturer_id_foreign" FOREIGN KEY ("lecturer_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "classes_class_code_index" ON "classes" ("class_code");
CREATE INDEX IF NOT EXISTS "classes_course_id_index" ON "classes" ("course_id");
CREATE INDEX IF NOT EXISTS "classes_lecturer_id_index" ON "classes" ("lecturer_id");

-- 4. CLASS MEMBERS TABLE
-- Mahasiswa yang terdaftar di kelas (via Class Code)
CREATE TABLE IF NOT EXISTS "class_members" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "class_room_id" uuid NOT NULL,
  "student_id" uuid NOT NULL,
  "status" varchar(20) NOT NULL DEFAULT 'active',
  "joined_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "class_members_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "class_members_class_room_id_student_id_unique" UNIQUE ("class_room_id", "student_id"),
  CONSTRAINT "class_members_class_room_id_foreign" FOREIGN KEY ("class_room_id") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "class_members_student_id_foreign" FOREIGN KEY ("student_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "class_members_status_check" CHECK ("status" IN ('active', 'dropped'))
);

CREATE INDEX IF NOT EXISTS "class_members_class_room_id_index" ON "class_members" ("class_room_id");
CREATE INDEX IF NOT EXISTS "class_members_student_id_index" ON "class_members" ("student_id");
