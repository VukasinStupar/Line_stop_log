import fs from "node:fs";
import path from "node:path";
import { db } from "./client";

const migrationsDirectory = path.join(process.cwd(), "db", "migrations");

function ensureSchemaMigrationsTable(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}

function readAppliedMigrationNames(): Set<string> {
  const rows = db.prepare<[], { name: string }>("SELECT name FROM schema_migrations").all();
  return new Set(rows.map((row) => row.name));
}

function readMigrationFileNames(): string[] {
  return fs
    .readdirSync(migrationsDirectory)
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort();
}

const applySingleMigration = db.transaction((name: string, sql: string) => {
  db.exec(sql);
  db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
});

export function applyPendingMigrations(): string[] {
  ensureSchemaMigrationsTable();
  const appliedNames = readAppliedMigrationNames();
  const pendingNames = readMigrationFileNames().filter((name) => !appliedNames.has(name));
  for (const name of pendingNames) {
    const sql = fs.readFileSync(path.join(migrationsDirectory, name), "utf8");
    applySingleMigration(name, sql);
  }
  return pendingNames;
}
