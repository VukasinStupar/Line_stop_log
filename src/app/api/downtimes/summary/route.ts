import type { NextRequest } from "next/server";
import {
  DOWNTIME_API_MESSAGES,
  badRequestResponse,
  okResponse,
  parseDowntimeFilterQuery,
  respondWithServerErrorFallback,
} from "@/server/downtimeApiResponses";
import { getDowntimeSummary } from "@/server/downtimeService";

export async function GET(request: NextRequest) {
  return respondWithServerErrorFallback("Failed to load downtime summary", async () => {
    const filters = parseDowntimeFilterQuery(request);
    if (!filters.success) {
      return badRequestResponse(DOWNTIME_API_MESSAGES.invalidFilters, filters.fieldErrors);
    }
    return okResponse({ summary: await getDowntimeSummary(filters.criteria) });
  });
}
