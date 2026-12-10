import { DOWNTIME_CAUSE_LABELS } from "@/domain/downtime";
import { calculateSummaryBarPercent, type DowntimeSummary, type DowntimeSummaryBreakdown } from "@/domain/downtimeSummary";

export type StatisticsRow = {
  id: string;
  label: string;
  count: number;
  minutes: number;
  barPercent: number;
  sharePercent: number;
};

export type StatisticsGroupId = "line" | "cause";

export type StatisticsGroup = {
  id: StatisticsGroupId;
  title: string;
  itemHeading: string;
  rows: StatisticsRow[];
};

const SHARE_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function toStatisticsRows<Key extends string | number>(
  breakdown: DowntimeSummaryBreakdown<Key>,
  totalMinutes: number,
  formatLabel: (key: Key) => string,
): StatisticsRow[] {
  return breakdown.rows.map((row) => ({
    id: String(row.key),
    label: formatLabel(row.key),
    count: row.count,
    minutes: row.minutes,
    barPercent: calculateSummaryBarPercent(row.minutes, breakdown.maxMinutes),
    sharePercent: calculateSummaryBarPercent(row.minutes, totalMinutes),
  }));
}

export function buildStatisticsGroups(summary: DowntimeSummary): StatisticsGroup[] {
  const totalMinutes = summary.totals.minutes;
  return [
    {
      id: "line",
      title: "Per line",
      itemHeading: "Line",
      rows: toStatisticsRows(summary.byLine, totalMinutes, (line) => `Line ${line}`),
    },
    {
      id: "cause",
      title: "Per cause",
      itemHeading: "Cause",
      rows: toStatisticsRows(summary.byCause, totalMinutes, (cause) => DOWNTIME_CAUSE_LABELS[cause]),
    },
  ];
}

export function formatStatisticsShare(percent: number): string {
  return `${SHARE_FORMAT.format(percent)}%`;
}

export function formatStatisticsDowntimeCount(count: number): string {
  return count === 1 ? "1 downtime" : `${count} downtimes`;
}
