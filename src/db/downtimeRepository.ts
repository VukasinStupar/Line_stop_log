import { db } from "./client";

export type DowntimeRecord = {
  id: number;
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string | null;
};

const selectDowntimesNewestFirst = db.prepare<[], DowntimeRecord>(`
  SELECT
    id,
    line,
    start_date AS startDate,
    end_date AS endDate,
    cause,
    comment
  FROM downtimes
  ORDER BY start_date DESC, id DESC
`);

export function listDowntimesNewestFirst(): DowntimeRecord[] {
  return selectDowntimesNewestFirst.all();
}

export type NewDowntimeRecordInput = {
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string;
};

const insertDowntimeReturningRecord = db.prepare<[NewDowntimeRecordInput], DowntimeRecord>(`
  INSERT INTO downtimes (line, start_date, end_date, cause, comment)
  VALUES (@line, @startDate, @endDate, @cause, @comment)
  RETURNING
    id,
    line,
    start_date AS startDate,
    end_date AS endDate,
    cause,
    comment
`);

export function insertDowntime(input: NewDowntimeRecordInput): DowntimeRecord {
  const createdDowntime = insertDowntimeReturningRecord.get({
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
