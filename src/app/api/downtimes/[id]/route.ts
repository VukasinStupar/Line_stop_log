import type { NextRequest } from "next/server";
import { DOWNTIME_CLOSE_MESSAGES } from "@/domain/closeDowntimeValidation";
import {
  DOWNTIME_API_MESSAGES,
  badRequestResponse,
  conflictResponse,
  notFoundResponse,
  okResponse,
  readJsonObjectBody,
  respondWithServerErrorFallback,
  toDowntimeApiPayload,
} from "@/server/downtimeApiResponses";
import { closeDowntime, getDowntimeById } from "@/server/downtimeService";

export async function GET(_request: NextRequest, context: RouteContext<"/api/downtimes/[id]">) {
  return respondWithServerErrorFallback("Failed to load downtime", async () => {
    const { id } = await context.params;
    const downtime = await getDowntimeById(id);
    if (downtime === null) {
      return notFoundResponse(DOWNTIME_CLOSE_MESSAGES.notFound);
    }
    return okResponse({ downtime: toDowntimeApiPayload(downtime) });
  });
}

export async function PATCH(request: NextRequest, context: RouteContext<"/api/downtimes/[id]">) {
  return respondWithServerErrorFallback("Failed to close downtime", async () => {
    const { id } = await context.params;
    const body = await readJsonObjectBody(request);
    if (!body.success) {
      return badRequestResponse(DOWNTIME_API_MESSAGES.invalidJson);
    }
    const outcome = closeDowntime(id, body.body);
    switch (outcome.status) {
      case "notFound":
        return notFoundResponse(DOWNTIME_CLOSE_MESSAGES.notFound);
      case "alreadyClosed":
        return conflictResponse(DOWNTIME_CLOSE_MESSAGES.alreadyClosed);
      case "invalid":
        return badRequestResponse(DOWNTIME_API_MESSAGES.invalidDowntime, outcome.fieldErrors);
      case "overlap":
        return conflictResponse(DOWNTIME_API_MESSAGES.overlap, outcome.fieldErrors);
      case "closed":
        return okResponse({ downtime: toDowntimeApiPayload(outcome.downtime) });
    }
  });
}
