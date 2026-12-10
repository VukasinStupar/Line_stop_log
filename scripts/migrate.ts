import fs from "node:fs";
import path from "node:path";
import { db } from "../src/db/client";

const migrationsDirectory = path.join(process.cwd(), "db", "migrations");

function ensureMigrationsTable(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}

function appliedMigrationNames(): Set<string> {
  const rows = db.prepare("SELECT name FROM schema_migrations").all() as { name: string }[];
  return new Set(rows.map((row) => row.name));
}

function migrationFileNames(): string[] {
  return fs
    .readdirSync(migrationsDirectory)
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort();
}

const applyMigration = db.transaction((name: string, sql: string) => {
  db.exec(sql);
  db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
});

function migrate(): void {
  ensureMigrationsTable();
  const applied = appliedMigrationNames();
  const pending = migrationFileNames().filter((name) => !applied.has(name));

  for (const name of pending) {
    const sql = fs.readFileSync(path.join(migrationsDirectory, name), "utf8");
    applyMigration(name, sql);
    console.log(`Applied ${name}`);
  }

  console.log(pending.length === 0 ? "Database is up to date" : `Applied ${pending.length} migration(s)`);
}

migrate();
