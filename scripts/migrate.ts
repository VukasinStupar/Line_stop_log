import { applyPendingMigrations } from "../src/db/databaseMigrations";

const appliedMigrations = applyPendingMigrations();
for (const name of appliedMigrations) {
  console.log(`Applied ${name}`);
}
console.log(
  appliedMigrations.length === 0 ? "Database is up to date" : `Applied ${appliedMigrations.length} migration(s)`,
);
