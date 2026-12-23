import { Migration } from '@mikro-orm/migrations';

export class Migration20261221000001_AddProjectsAndTemplates extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS "projects" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "course_id" uuid NOT NULL,
        "class_room_id" uuid NULL,
        "lecturer_id" uuid NOT NULL,
        "title" varchar(255) NOT NULL,
        "description" text NULL,
        "invite_code" varchar(16) NOT NULL,
        "config" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "status" varchar(20) NOT NULL DEFAULT 'active',
        CONSTRAINT "projects_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "projects_invite_code_unique" UNIQUE ("invite_code"),
        CONSTRAINT "projects_course_id_foreign" FOREIGN KEY ("course_id") REFERENCES "courses" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "projects_class_room_id_foreign" FOREIGN KEY ("class_room_id") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT "projects_lecturer_id_foreign" FOREIGN KEY ("lecturer_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "projects_status_check" CHECK ("status" IN ('draft', 'active', 'completed', 'archived'))
      );
    `);

    this.addSql(
      `CREATE INDEX IF NOT EXISTS "projects_course_id_index" ON "projects" ("course_id");`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "projects_lecturer_id_index" ON "projects" ("lecturer_id");`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "projects_invite_code_index" ON "projects" ("invite_code");`,
    );

    this.addSql(`
      CREATE TABLE IF NOT EXISTS "project_templates" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lecturer_id" uuid NOT NULL,
        "course_id" uuid NULL,
        "source_project_id" uuid NULL,
        "name" varchar(150) NOT NULL,
        "description" text NULL,
        "config" jsonb NOT NULL DEFAULT '{}'::jsonb,
        CONSTRAINT "project_templates_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "project_templates_lecturer_id_foreign" FOREIGN KEY ("lecturer_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "project_templates_course_id_foreign" FOREIGN KEY ("course_id") REFERENCES "courses" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT "project_templates_source_project_id_foreign" FOREIGN KEY ("source_project_id") REFERENCES "projects" ("id") ON DELETE SET NULL ON UPDATE CASCADE
      );
    `);

    this.addSql(
      `CREATE INDEX IF NOT EXISTS "project_templates_lecturer_id_index" ON "project_templates" ("lecturer_id");`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "project_templates_course_id_index" ON "project_templates" ("course_id");`,
    );
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS "project_templates" CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS "projects" CASCADE;`);
  }
}
