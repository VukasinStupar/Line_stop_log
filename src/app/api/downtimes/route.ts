import type { NextRequest } from "next/server";
import {
  DOWNTIME_API_MESSAGES,
  badRequestResponse,
  conflictResponse,
  createdResponse,
  okResponse,
  parseDowntimeFilterQuery,
  readJsonObjectBody,
  respondWithServerErrorFallback,
  toDowntimeApiPayload,
} from "@/server/downtimeApiResponses";
import { createDowntime, getDowntimesNewestFirst } from "@/server/downtimeService";

export async function GET(request: NextRequest) {
  return respondWithServerErrorFallback("Failed to load downtimes", async () => {
    const filters = parseDowntimeFilterQuery(request);
    if (!filters.success) {
      return badRequestResponse(DOWNTIME_API_MESSAGES.invalidFilters, filters.fieldErrors);
    }
    const downtimes = await getDowntimesNewestFirst(filters.criteria);
    return okResponse({ downtimes: downtimes.map(toDowntimeApiPayload) });
  });
}

export async function POST(request: NextRequest) {
  return respondWithServerErrorFallback("Failed to create downtime", async () => {
    const body = await readJsonObjectBody(request);
    if (!body.success) {
      return badRequestResponse(DOWNTIME_API_MESSAGES.invalidJson);
    }
    const outcome = createDowntime(body.body);
    if (outcome.status === "invalid") {
      return badRequestResponse(DOWNTIME_API_MESSAGES.invalidDowntime, outcome.fieldErrors);
    }
    if (outcome.status === "overlap") {
      return conflictResponse(DOWNTIME_API_MESSAGES.overlap, outcome.fieldErrors);
    }
    return createdResponse({ downtime: toDowntimeApiPayload(outcome.downtime) });
  });
}
