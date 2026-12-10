import { unstable_rethrow } from "next/navigation";
import type { Downtime } from "@/domain/downtime";
import { calculateDowntimeDurationMinutes } from "@/domain/downtimeDuration";
import { getDowntimesNewestFirst } from "@/server/downtimeService";

const INTERNAL_SERVER_ERROR_STATUS = 500;

function withDurationMinutes(downtime: Downtime) {
  return { ...downtime, durationMinutes: calculateDowntimeDurationMinutes(downtime) };
}

export async function GET() {
  try {
    const downtimes = await getDowntimesNewestFirst();
    return Response.json({ downtimes: downtimes.map(withDurationMinutes) });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to load downtimes", error);
    return Response.json(
      { error: "Failed to load downtimes" },
      { status: INTERNAL_SERVER_ERROR_STATUS },
    );
  }
}
