import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { NextRequest } from "next/server";
import type { Downtime } from "@/domain/downtime";
import { calculateDowntimeDurationMinutes } from "@/domain/downtimeDuration";
import {
  DOWNTIME_LIST_FILTER_FIELDS,
  parseDowntimeSearchParams,
  type DowntimeListFilterResult,
  type DowntimeSearchParams,
} from "@/domain/downtimeListFilters";

type ApiFieldErrors = Partial<Record<string, string>>;

export type JsonObjectBody = Record<string, unknown>;

export type JsonObjectBodyResult = { success: true; body: JsonObjectBody } | { success: false };

const HTTP_STATUS = {
  ok: { code: 200, name: "OK" },
  created: { code: 201, name: "Created" },
  badRequest: { code: 400, name: "Bad Request" },
  notFound: { code: 404, name: "Not Found" },
  conflict: { code: 409, name: "Conflict" },
  internalServerError: { code: 500, name: "Internal Server Error" },
} as const;

export const DOWNTIME_API_MESSAGES = {
  invalidFilters: "The filters are invalid",
  invalidJson: "The request body must be a JSON object",
  invalidDowntime: "The downtime is invalid",
  overlap: "The downtime overlaps another downtime on the same line",
  unexpected: "An unexpected error occurred",
} as const;

type ApiErrorStatus = Exclude<keyof typeof HTTP_STATUS, "ok" | "created">;

function apiErrorResponse(status: ApiErrorStatus, message: string, fieldErrors?: ApiFieldErrors): Response {
  const { code, name } = HTTP_STATUS[status];
  const body = fieldErrors === undefined ? { error: name, message } : { error: name, message, fieldErrors };
  return Response.json(body, { status: code });
}

export function okResponse(body: object): Response {
  return Response.json(body, { status: HTTP_STATUS.ok.code });
}

export function createdResponse(body: object): Response {
  return Response.json(body, { status: HTTP_STATUS.created.code });
}

export function badRequestResponse(message: string, fieldErrors: ApiFieldErrors = {}): Response {
  return apiErrorResponse("badRequest", message, fieldErrors);
}

export function notFoundResponse(message: string): Response {
  return apiErrorResponse("notFound", message);
}

export function conflictResponse(message: string, fieldErrors: ApiFieldErrors = {}): Response {
  return apiErrorResponse("conflict", message, fieldErrors);
}

export async function respondWithServerErrorFallback(
  failureLogMessage: string,
  handle: () => Promise<Response>,
): Promise<Response> {
  try {
    return await handle();
  } catch (error) {
    unstable_rethrow(error);
    console.error(failureLogMessage, error);
    return apiErrorResponse("internalServerError", DOWNTIME_API_MESSAGES.unexpected);
  }
}

export function toDowntimeApiPayload(downtime: Downtime) {
  return { ...downtime, durationMinutes: calculateDowntimeDurationMinutes(downtime) };
}

export function parseDowntimeFilterQuery(request: NextRequest): DowntimeListFilterResult {
  const { searchParams } = request.nextUrl;
  const query: DowntimeSearchParams = Object.fromEntries(
    DOWNTIME_LIST_FILTER_FIELDS.map((field) => [field, searchParams.get(field) ?? undefined]),
  );
  return parseDowntimeSearchParams(query);
}

function isJsonObject(value: unknown): value is JsonObjectBody {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function readJsonObjectBody(request: Request): Promise<JsonObjectBodyResult> {
  const text = await request.text();
  if (text.trim() === "") {
    return { success: true, body: {} };
  }
  try {
    const body: unknown = JSON.parse(text);
    return isJsonObject(body) ? { success: true, body } : { success: false };
  } catch {
    return { success: false };
  }
}
