import { unstable_rethrow } from "next/navigation";
import type { NextRequest } from "next/server";
import type { Downtime } from "@/domain/downtime";
import { calculateDowntimeDurationMinutes } from "@/domain/downtimeDuration";
import {
  DOWNTIME_LIST_FILTER_FIELDS,
  parseDowntimeSearchParams,
  type DowntimeSearchParams,
} from "@/domain/downtimeListFilters";
import { getDowntimesNewestFirst } from "@/server/downtimeService";

const BAD_REQUEST_STATUS = 400;
const INTERNAL_SERVER_ERROR_STATUS = 500;
const INVALID_FILTERS_MESSAGE = "Invalid filters";

function withDurationMinutes(downtime: Downtime) {
  return { ...downtime, durationMinutes: calculateDowntimeDurationMinutes(downtime) };
}

function readFirstQueryValues(searchParams: URLSearchParams): DowntimeSearchParams {
  return Object.fromEntries(
    DOWNTIME_LIST_FILTER_FIELDS.map((field) => [field, searchParams.get(field) ?? undefined]),
  );
}

export async function GET(request: NextRequest) {
  const filters = parseDowntimeSearchParams(readFirstQueryValues(request.nextUrl.searchParams));
  if (!filters.success) {
    return Response.json(
      { error: INVALID_FILTERS_MESSAGE, fieldErrors: filters.fieldErrors },
      { status: BAD_REQUEST_STATUS },
    );
  }
  try {
    const downtimes = await getDowntimesNewestFirst(filters.criteria);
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
