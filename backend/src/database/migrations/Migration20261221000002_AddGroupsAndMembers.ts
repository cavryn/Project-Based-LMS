import { Migration } from '@mikro-orm/migrations';

export class Migration20261221000002_AddGroupsAndMembers extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS "groups" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "project_id" uuid NOT NULL,
        "name" varchar(100) NOT NULL,
        "max_members" smallint NOT NULL DEFAULT 5,
        CONSTRAINT "groups_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "groups_project_id_name_unique" UNIQUE ("project_id", "name"),
        CONSTRAINT "groups_project_id_foreign" FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "groups_max_members_check" CHECK ("max_members" >= 1)
      );
    `);

    this.addSql(
      `CREATE INDEX IF NOT EXISTS "groups_project_id_index" ON "groups" ("project_id");`,
    );

    this.addSql(`
      CREATE TABLE IF NOT EXISTS "group_members" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "group_id" uuid NOT NULL,
        "project_id" uuid NOT NULL,
        "student_id" uuid NOT NULL,
        "jabatan" varchar(20) NOT NULL DEFAULT 'anggota',
        "peran" varchar(100) NULL,
        "joined_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "group_members_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "group_members_project_id_student_id_unique" UNIQUE ("project_id", "student_id"),
        CONSTRAINT "group_members_group_id_foreign" FOREIGN KEY ("group_id") REFERENCES "groups" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "group_members_project_id_foreign" FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "group_members_student_id_foreign" FOREIGN KEY ("student_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "group_members_jabatan_check" CHECK ("jabatan" IN ('ketua', 'anggota'))
      );
    `);

    this.addSql(
      `CREATE INDEX IF NOT EXISTS "group_members_group_id_index" ON "group_members" ("group_id");`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "group_members_project_id_index" ON "group_members" ("project_id");`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "group_members_student_id_index" ON "group_members" ("student_id");`,
    );
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS "group_members" CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS "groups" CASCADE;`);
  }
}
