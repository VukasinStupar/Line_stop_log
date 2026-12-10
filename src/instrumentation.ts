export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }
  const { initializeDatabase } = await import("./db/databaseInitialization");
  const { appliedMigrations, seededDowntimes } = initializeDatabase();
  if (appliedMigrations.length > 0 || seededDowntimes > 0) {
    console.log(
      `Database initialized: ${appliedMigrations.length} migration(s) applied, ${seededDowntimes} sample downtime(s) inserted`,
    );
  }
}
