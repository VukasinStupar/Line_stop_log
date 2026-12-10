import { DOWNTIME_CAUSES, DOWNTIME_LINES, type Downtime, type DowntimeCause, type DowntimeLine } from "./downtime";
import { toWholeMinutes } from "./downtimeDuration";

export type DowntimeSummaryRange = { from?: string; to?: string };

export type DowntimeSummaryTotals = { count: number; minutes: number };

export type DowntimeSummaryRow<Key> = DowntimeSummaryTotals & { key: Key };

export type DowntimeSummaryBreakdown<Key> = {
  rows: DowntimeSummaryRow<Key>[];
  maxMinutes: number;
  maxCount: number;
};

export type DowntimeSummary = {
  totals: DowntimeSummaryTotals;
  byLine: DowntimeSummaryBreakdown<DowntimeLine>;
  byCause: DowntimeSummaryBreakdown<DowntimeCause>;
};

type CountedDowntime = Pick<Downtime, "line" | "cause"> & { minutes: number };

const FULL_PERCENT = 100;

export function calculateCountedDowntimeMinutes(
  downtime: Pick<Downtime, "startDate" | "endDate">,
  range: DowntimeSummaryRange,
  now: Date,
): number {
  const startMs = Date.parse(downtime.startDate);
  const endMs = downtime.endDate === null ? now.getTime() : Date.parse(downtime.endDate);
  const countedStartMs = range.from === undefined ? startMs : Math.max(startMs, Date.parse(range.from));
  const countedEndMs = range.to === undefined ? endMs : Math.min(endMs, Date.parse(range.to));
  return Math.max(0, toWholeMinutes(countedEndMs - countedStartMs));
}

function sumCountedDowntimes(downtimes: readonly CountedDowntime[]): DowntimeSummaryTotals {
  return {
    count: downtimes.length,
    minutes: downtimes.reduce((total, downtime) => total + downtime.minutes, 0),
  };
}

function compareSummaryRowsLargestFirst(first: DowntimeSummaryTotals, second: DowntimeSummaryTotals): number {
  return second.minutes - first.minutes || second.count - first.count;
}

function buildSummaryBreakdown<Key>(
  keys: readonly Key[],
  downtimes: readonly CountedDowntime[],
  readKey: (downtime: CountedDowntime) => Key,
): DowntimeSummaryBreakdown<Key> {
  const rows = keys
    .map((key) => ({ key, ...sumCountedDowntimes(downtimes.filter((downtime) => readKey(downtime) === key)) }))
    .filter((row) => row.count > 0)
    .sort(compareSummaryRowsLargestFirst);
  return {
    rows,
    maxMinutes: Math.max(0, ...rows.map((row) => row.minutes)),
    maxCount: Math.max(0, ...rows.map((row) => row.count)),
  };
}

export function summarizeDowntimes(
  downtimes: readonly Downtime[],
  range: DowntimeSummaryRange,
  now: Date,
): DowntimeSummary {
  const countedDowntimes = downtimes.map((downtime) => ({
    line: downtime.line,
    cause: downtime.cause,
    minutes: calculateCountedDowntimeMinutes(downtime, range, now),
  }));
  return {
    totals: sumCountedDowntimes(countedDowntimes),
    byLine: buildSummaryBreakdown(DOWNTIME_LINES, countedDowntimes, (downtime) => downtime.line),
    byCause: buildSummaryBreakdown(DOWNTIME_CAUSES, countedDowntimes, (downtime) => downtime.cause),
  };
}

export function calculateSummaryBarPercent(value: number, maxValue: number): number {
  return maxValue > 0 ? (value / maxValue) * FULL_PERCENT : 0;
}
