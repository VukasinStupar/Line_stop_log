import type { Statement } from "better-sqlite3";
import { db } from "./client";

function prepareOnFirstUse<StatementParameters extends unknown[], StatementResult>(
  sql: string,
): () => Statement<StatementParameters, StatementResult> {
  let preparedStatement: Statement<StatementParameters, StatementResult> | undefined;
  return () => {
    preparedStatement ??= db.prepare<StatementParameters, StatementResult>(sql);
    return preparedStatement;
  };
}

export type DowntimeRecord = {
  id: number;
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string | null;
};

const downtimeRecordColumns = `
  id,
  line,
  start_date AS startDate,
  end_date AS endDate,
  cause,
  comment
`;

export type DowntimeListFilters = {
  line?: number;
  from?: string;
  to?: string;
};

function buildDowntimeListQuery(filters: DowntimeListFilters): string {
  const conditions: string[] = [];
  if (filters.line !== undefined) {
    conditions.push("line = @line");
  }
  if (filters.from !== undefined) {
    conditions.push("(end_date IS NULL OR end_date >= @from)");
  }
  if (filters.to !== undefined) {
    conditions.push("start_date <= @to");
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return `
    SELECT ${downtimeRecordColumns}
    FROM downtimes
    ${whereClause}
    ORDER BY start_date DESC, id DESC
  `;
}

export function listDowntimesNewestFirst(filters: DowntimeListFilters = {}): DowntimeRecord[] {
  const parameters: DowntimeListFilters = {};
  if (filters.line !== undefined) {
    parameters.line = filters.line;
  }
  if (filters.from !== undefined) {
    parameters.from = filters.from;
  }
  if (filters.to !== undefined) {
    parameters.to = filters.to;
  }
  return db.prepare<[DowntimeListFilters], DowntimeRecord>(buildDowntimeListQuery(filters)).all(parameters);
}

const selectDowntimeById = prepareOnFirstUse<[{ id: number }], DowntimeRecord>(`
  SELECT ${downtimeRecordColumns}
  FROM downtimes
  WHERE id = @id
`);

export function findDowntimeById(id: number): DowntimeRecord | null {
  return selectDowntimeById().get({ id }) ?? null;
}

export type DowntimeOverlapQuery = {
  line: number;
  startDate: string;
  endDate: string | null;
  excludeId?: number;
};

const selectFirstOverlappingDowntime = prepareOnFirstUse<
  [{ line: number; startDate: string; endDate: string | null; excludeId: number | null }],
  DowntimeRecord
>(`
  SELECT ${downtimeRecordColumns}
  FROM downtimes
  WHERE line = @line
    AND (@excludeId IS NULL OR id <> @excludeId)
    AND (@endDate IS NULL OR start_date < @endDate)
    AND (end_date IS NULL OR @startDate < end_date)
  ORDER BY start_date ASC, id ASC
  LIMIT 1
`);

export function findOverlappingDowntime(query: DowntimeOverlapQuery): DowntimeRecord | null {
  return (
    selectFirstOverlappingDowntime().get({
      line: query.line,
      startDate: query.startDate,
      endDate: query.endDate,
      excludeId: query.excludeId ?? null,
    }) ?? null
  );
}

export type NewDowntimeRecordInput = {
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string;
};

const insertDowntimeReturningRecord = prepareOnFirstUse<[NewDowntimeRecordInput], DowntimeRecord>(`
  INSERT INTO downtimes (line, start_date, end_date, cause, comment)
  VALUES (@line, @startDate, @endDate, @cause, @comment)
  RETURNING ${downtimeRecordColumns}
`);

export function insertDowntime(input: NewDowntimeRecordInput): DowntimeRecord {
  const createdDowntime = insertDowntimeReturningRecord().get({
    line: input.line,
    startDate: input.startDate,
    endDate: input.endDate,
    cause: input.cause,
    comment: input.comment,
  });
  if (createdDowntime === undefined) {
    throw new Error("Failed to insert downtime");
  }
  return createdDowntime;
}

const updatePendingDowntimeEndDate = prepareOnFirstUse<[{ id: number; endDate: string }], DowntimeRecord>(`
  UPDATE downtimes
  SET end_date = @endDate
  WHERE id = @id AND end_date IS NULL
  RETURNING ${downtimeRecordColumns}
`);

export function closePendingDowntime(id: number, endDate: string): DowntimeRecord | null {
  return updatePendingDowntimeEndDate().get({ id, endDate }) ?? null;
}
