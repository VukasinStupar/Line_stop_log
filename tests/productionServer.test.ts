import { copyFileSync } from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import {
  applyMigrations,
  buildForProduction,
  createTemporaryDirectory,
  removeTemporaryDirectory,
  startProductionServer,
  stopServer,
  type RunningServer,
} from "./testServerHelpers";

type ApiErrorBody = { error: string; message: string; fieldErrors?: Record<string, string> };

type ApiDowntime = {
  id: number;
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string | null;
  durationMinutes: number | null;
};

type ApiSummaryRow = { key: string | number; count: number; minutes: number };

type ApiSummary = {
  totals: { count: number; minutes: number };
  byLine: { rows: ApiSummaryRow[] };
  byCause: { rows: ApiSummaryRow[] };
};

type ApiResponse<Body> = { status: number; body: Body };

type DowntimeInput = {
  line?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  cause?: unknown;
  comment?: unknown;
};

let workDirectory = "";
let databaseWithoutSampleData = "";

before(async () => {
  workDirectory = createTemporaryDirectory("production");
  databaseWithoutSampleData = path.join(workDirectory, "template.db");
  await buildForProduction(path.join(workDirectory, "missing-at-build.db"));
  await applyMigrations(databaseWithoutSampleData);
  const database = new Database(databaseWithoutSampleData);
  database
    .prepare("INSERT INTO downtimes (line, start_date, end_date, cause, comment) VALUES (?, ?, ?, ?, ?)")
    .run(3, "2020-01-01T00:00:00.000Z", "2020-01-01T00:01:00.000Z", "other", "Placeholder that prevents sample data");
  database.close();
}, { timeout: 300_000 });

after(() => {
  if (workDirectory !== "") {
    removeTemporaryDirectory(workDirectory);
  }
});

async function withProductionServer(
  databaseName: string,
  useSampleData: boolean,
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const databasePath = path.join(workDirectory, `${databaseName}.db`);
  if (!useSampleData) {
    copyFileSync(databaseWithoutSampleData, databasePath);
  }
  let server: RunningServer | undefined;
  try {
    server = await startProductionServer(databasePath);
    await run(server.baseUrl);
  } finally {
    if (server !== undefined) {
      stopServer(server);
    }
  }
}

async function requestJson<Body>(url: string, method = "GET", payload?: unknown): Promise<ApiResponse<Body>> {
  const response = await fetch(url, {
    method,
    headers: payload === undefined ? undefined : { "Content-Type": "application/json" },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  return { status: response.status, body: (await response.json()) as Body };
}

function postDowntime<Body = { downtime: ApiDowntime }>(baseUrl: string, input: DowntimeInput) {
  return requestJson<Body>(`${baseUrl}/api/downtimes`, "POST", input);
}

function closeDowntimeThroughApi<Body = { downtime: ApiDowntime }>(baseUrl: string, id: number, endDate: string) {
  return requestJson<Body>(`${baseUrl}/api/downtimes/${id}`, "PATCH", { endDate });
}

function utcTime(day: string, time: string): string {
  return `${day}T${time}:00.000Z`;
}

function validDowntime(line: number, startDate: string, endDate: string | null): DowntimeInput {
  return { line, startDate, endDate, cause: "mechanical_failure", comment: "Conveyor drive motor failed and was replaced" };
}

test("production build starts on an empty database, seeds sample data and serves every page", { timeout: 120_000 }, async () => {
  await withProductionServer("seeded", true, async (baseUrl) => {
    const downtimes = await requestJson<{ downtimes: ApiDowntime[] }>(`${baseUrl}/api/downtimes`);
    assert.equal(downtimes.status, 200);
    assert.ok(downtimes.body.downtimes.length > 0, "sample downtimes are inserted on first start");

    const firstId = downtimes.body.downtimes[0].id;
    for (const page of ["/", "/summary", "/downtimes/new", `/downtimes/${firstId}/close`]) {
      const response = await fetch(`${baseUrl}${page}`);
      assert.equal(response.status, 200, `${page} responds with 200`);
      assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    }

    const summary = await requestJson<{ summary: ApiSummary }>(`${baseUrl}/api/downtimes/summary`);
    assert.equal(summary.status, 200);
    assert.equal(summary.body.summary.totals.count, downtimes.body.downtimes.length);
  });
});

test("creating downtimes follows every overlap example from the README", { timeout: 120_000 }, async () => {
  const readmeOverlapExamples = [
    { line: 1, day: "2026-02-01", existing: ["07:00", "08:00"], candidate: ["09:00", "10:00"], expectedStatus: 201 },
    { line: 1, day: "2026-02-02", existing: ["07:00", "08:00"], candidate: ["08:00", "08:01"], expectedStatus: 201 },
    { line: 1, day: "2026-02-03", existing: ["08:00", "10:00"], candidate: ["09:00", "10:00"], expectedStatus: 409 },
    { line: 1, day: "2026-02-04", existing: ["08:00", "10:00"], candidate: ["07:00", "08:30"], expectedStatus: 409 },
    { line: 1, day: "2026-02-05", existing: ["07:00", "08:00"], candidate: ["09:00", null], expectedStatus: 201 },
    { line: 2, day: "2026-02-05", existing: ["09:00", null], candidate: ["11:00", "12:00"], expectedStatus: 409 },
    { line: 3, day: "2026-02-05", existing: ["09:00", null], candidate: ["07:00", "08:00"], expectedStatus: 201 },
  ];

  await withProductionServer("overlap", false, async (baseUrl) => {
    for (const { line, day, existing, candidate, expectedStatus } of readmeOverlapExamples) {
      const example = `line ${line} on ${day}: existing ${existing.join("-")}, new ${candidate.join("-")}`;
      const toInput = ([start, end]: (string | null)[]) =>
        validDowntime(line, utcTime(day, start ?? ""), end === null ? null : utcTime(day, end));

      const existingResponse = await postDowntime(baseUrl, toInput(existing));
      assert.equal(existingResponse.status, 201, `${example}: the existing downtime is created`);

      const candidateResponse = await postDowntime<ApiErrorBody>(baseUrl, toInput(candidate));
      assert.equal(candidateResponse.status, expectedStatus, example);
      if (expectedStatus === 409) {
        assert.equal(candidateResponse.body.error, "Conflict", example);
        assert.ok(candidateResponse.body.fieldErrors?.startDate, `${example}: the conflict is reported on startDate`);
      }
    }

    const otherLine = await postDowntime(baseUrl, validDowntime(2, utcTime("2026-02-03", "08:30"), utcTime("2026-02-03", "09:30")));
    assert.equal(otherLine.status, 201, "downtimes on different lines never conflict");
  });
});

test("API rejects invalid fields with 400 and closes only pending downtimes with 200, 404 and 409", { timeout: 120_000 }, async () => {
  const start = utcTime("2026-03-01", "08:00");
  const oneHourFromNow = new Date(Date.now() + 60 * 60_000).toISOString();
  const valid = validDowntime(1, start, utcTime("2026-03-01", "09:00"));
  const invalidInputs: { field: string; input: DowntimeInput }[] = [
    { field: "line", input: { ...valid, line: 4 } },
    { field: "cause", input: { ...valid, cause: "broken_conveyor" } },
    { field: "startDate", input: { ...valid, startDate: oneHourFromNow, endDate: null } },
    { field: "endDate", input: { ...valid, endDate: oneHourFromNow } },
    { field: "endDate", input: { ...valid, endDate: start } },
    { field: "endDate", input: { ...valid, endDate: utcTime("2026-03-08", "08:01") } },
    { field: "comment", input: { ...valid, comment: "" } },
    { field: "comment", input: { ...valid, comment: "x".repeat(501) } },
  ];

  await withProductionServer("validation", false, async (baseUrl) => {
    const empty = await postDowntime<ApiErrorBody>(baseUrl, {});
    assert.equal(empty.status, 400);
    assert.equal(empty.body.error, "Bad Request");
    assert.deepEqual(Object.keys(empty.body.fieldErrors ?? {}).sort(), ["cause", "comment", "line", "startDate"]);

    for (const { field, input } of invalidInputs) {
      const response = await postDowntime<ApiErrorBody>(baseUrl, input);
      assert.equal(response.status, 400, `invalid ${field}: ${JSON.stringify(input).slice(0, 160)}`);
      assert.ok(response.body.fieldErrors?.[field], `the error is reported on ${field}`);
    }

    const longestAllowed = await postDowntime(baseUrl, {
      ...validDowntime(2, start, utcTime("2026-03-08", "08:00")),
      comment: "x".repeat(500),
    });
    assert.equal(longestAllowed.status, 201, "7 days and 500 comment characters are allowed");

    const pending = await postDowntime(baseUrl, validDowntime(1, start, null));
    assert.equal(pending.status, 201);
    const pendingId = pending.body.downtime.id;

    const endBeforeStart = await closeDowntimeThroughApi<ApiErrorBody>(baseUrl, pendingId, utcTime("2026-03-01", "07:59"));
    assert.equal(endBeforeStart.status, 400);
    assert.ok(endBeforeStart.body.fieldErrors?.endDate);

    const closed = await closeDowntimeThroughApi(baseUrl, pendingId, utcTime("2026-03-01", "08:30"));
    assert.equal(closed.status, 200);
    assert.equal(closed.body.downtime.endDate, utcTime("2026-03-01", "08:30"));
    assert.equal(closed.body.downtime.durationMinutes, 30);

    const closedAgain = await closeDowntimeThroughApi<ApiErrorBody>(baseUrl, pendingId, utcTime("2026-03-01", "08:40"));
    assert.equal(closedAgain.status, 409);
    assert.equal(closedAgain.body.error, "Conflict");

    const unknown = await closeDowntimeThroughApi<ApiErrorBody>(baseUrl, 999_999, utcTime("2026-03-01", "08:30"));
    assert.equal(unknown.status, 404);
    assert.equal(unknown.body.error, "Not Found");
  });
});

test("summary counts only the time inside the range and a pending downtime until now", { timeout: 120_000 }, async () => {
  const day = "2026-04-01";
  const range = `from=${utcTime(day, "08:00")}&to=${utcTime(day, "12:00")}`;

  await withProductionServer("summary", false, async (baseUrl) => {
    const closedAcrossRangeStart = await postDowntime(baseUrl, validDowntime(1, utcTime(day, "07:00"), utcTime(day, "09:00")));
    const pendingInsideRange = await postDowntime(baseUrl, {
      ...validDowntime(1, utcTime(day, "11:00"), null),
      cause: "material_shortage",
      comment: "Housings from the warehouse did not arrive",
    });
    const outsideRange = await postDowntime(baseUrl, validDowntime(2, utcTime(day, "13:00"), utcTime(day, "14:00")));
    for (const created of [closedAcrossRangeStart, pendingInsideRange, outsideRange]) {
      assert.equal(created.status, 201);
    }

    const summary = await requestJson<{ summary: ApiSummary }>(`${baseUrl}/api/downtimes/summary?${range}`);
    assert.equal(summary.status, 200);
    assert.deepEqual(summary.body.summary.totals, { count: 2, minutes: 120 });
    assert.deepEqual(summary.body.summary.byLine.rows, [{ key: 1, count: 2, minutes: 120 }]);
    assert.deepEqual(
      [...summary.body.summary.byCause.rows].sort((first, second) => String(first.key).localeCompare(String(second.key))),
      [
        { key: "material_shortage", count: 1, minutes: 60 },
        { key: "mechanical_failure", count: 1, minutes: 60 },
      ],
    );

    const list = await requestJson<{ downtimes: ApiDowntime[] }>(`${baseUrl}/api/downtimes?${range}`);
    assert.deepEqual(
      list.body.downtimes.map((downtime) => downtime.id),
      [pendingInsideRange.body.downtime.id, closedAcrossRangeStart.body.downtime.id],
    );
  });
});
