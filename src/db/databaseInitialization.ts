import { applyPendingMigrations } from "./databaseMigrations";
import { seedSampleDowntimesIfEmpty } from "./sampleDowntimes";

export type DatabaseInitializationResult = {
  appliedMigrations: string[];
  seededDowntimes: number;
};

export function initializeDatabase(): DatabaseInitializationResult {
  const appliedMigrations = applyPendingMigrations();
  const seededDowntimes = seedSampleDowntimesIfEmpty();
  return { appliedMigrations, seededDowntimes };
}
