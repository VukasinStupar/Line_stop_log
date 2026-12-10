async function resetDevelopmentDatabase(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to reset the database: NODE_ENV is production");
    process.exitCode = 1;
    return;
  }
  const { applyPendingMigrations } = await import("../src/db/databaseMigrations");
  const { replaceAllDowntimesWithSampleData } = await import("../src/db/sampleDowntimes");
  const appliedMigrations = applyPendingMigrations();
  if (appliedMigrations.length > 0) {
    console.log(`Applied ${appliedMigrations.length} migration(s)`);
  }
  const { deletedDowntimes, seededDowntimes } = replaceAllDowntimesWithSampleData();
  console.log(`Deleted ${deletedDowntimes} downtimes and seeded ${seededDowntimes} sample downtimes`);
}

void resetDevelopmentDatabase();
