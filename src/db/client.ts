import Database from "better-sqlite3";
import path from "node:path";

const databasePath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "db", "line_stop_log.db");

function openDatabase(): Database.Database {
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  return database;
}

const globalForDatabase = globalThis as typeof globalThis & {
  database?: Database.Database;
};

export const db = globalForDatabase.database ?? openDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.database = db;
}
