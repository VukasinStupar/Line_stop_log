import { initializeDatabase } from "../src/db/databaseInitialization";

const { appliedMigrations, seededDowntimes } = initializeDatabase();
if (appliedMigrations.length > 0) {
  console.log(`Applied ${appliedMigrations.length} migration(s)`);
}
console.log(
  seededDowntimes === 0
    ? "Skipped seeding: downtimes already contains data"
    : `Seeded ${seededDowntimes} downtimes`,
);
