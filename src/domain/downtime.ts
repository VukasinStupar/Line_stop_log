export const DOWNTIME_LINES = [1, 2, 3] as const;

export type DowntimeLine = (typeof DOWNTIME_LINES)[number];

export const DOWNTIME_CAUSES = [
  "mechanical_failure",
  "material_shortage",
  "overload",
  "quality_issue",
  "planned_maintenance",
  "other",
] as const;

export type DowntimeCause = (typeof DOWNTIME_CAUSES)[number];

export const DOWNTIME_CAUSE_LABELS: Record<DowntimeCause, string> = {
  mechanical_failure: "Mechanical failure",
  material_shortage: "Material shortage",
  overload: "Overload",
  quality_issue: "Quality issue",
  planned_maintenance: "Planned maintenance",
  other: "Other",
};

export type Downtime = {
  id: number;
  line: DowntimeLine;
  startDate: string;
  endDate: string | null;
  cause: DowntimeCause;
  comment: string | null;
};

export function isDowntimeLine(value: number): value is DowntimeLine {
  return DOWNTIME_LINES.some((line) => line === value);
}

export function isDowntimeCause(value: string): value is DowntimeCause {
  return DOWNTIME_CAUSES.some((cause) => cause === value);
}

export const PENDING_DOWNTIME_LABEL = "Pending";
