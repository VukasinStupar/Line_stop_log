import { db } from "./client";

type SampleDowntimeTemplate = {
  line: number;
  startMinutesAgo: number;
  durationMinutes: number | null;
  cause: string;
  comment: string;
};

type SampleDowntimeRow = {
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string;
};

const MINUTE_MS = 60_000;

const sampleDowntimeTemplates: SampleDowntimeTemplate[] = [
  {
    line: 1,
    startMinutesAgo: 6 * 24 * 60 + 300,
    durationMinutes: 37,
    cause: "mechanical_failure",
    comment: "Conveyor belt bearing seized and had to be replaced.",
  },
  {
    line: 2,
    startMinutesAgo: 5 * 24 * 60 + 600,
    durationMinutes: 18,
    cause: "material_shortage",
    comment: "Ran out of steel coils, waited for the next delivery from the warehouse.",
  },
  {
    line: 3,
    startMinutesAgo: 4 * 24 * 60 + 420,
    durationMinutes: 165,
    cause: "planned_maintenance",
    comment: "Scheduled lubrication of the press and calibration of the line sensors.",
  },
  {
    line: 1,
    startMinutesAgo: 3 * 24 * 60 + 200,
    durationMinutes: 26 * 60 + 5,
    cause: "quality_issue",
    comment: "Welds failed final inspection, line held until the root cause was found.",
  },
  {
    line: 2,
    startMinutesAgo: 2 * 24 * 60 + 500,
    durationMinutes: 45,
    cause: "overload",
    comment: "Motor drive tripped on overcurrent after the line ran above rated speed.",
  },
  {
    line: 3,
    startMinutesAgo: 2 * 24 * 60 + 100,
    durationMinutes: 65,
    cause: "other",
    comment: "Power outage in hall B stopped the line until the supply was restored.",
  },
  {
    line: 1,
    startMinutesAgo: 24 * 60 + 90,
    durationMinutes: 95,
    cause: "material_shortage",
    comment: "Packaging film was not delivered to the line on time.",
  },
  {
    line: 3,
    startMinutesAgo: 600,
    durationMinutes: 52,
    cause: "quality_issue",
    comment: "Paint thickness out of tolerance, parts were reworked and the sprayer adjusted.",
  },
  {
    line: 2,
    startMinutesAgo: 140,
    durationMinutes: null,
    cause: "mechanical_failure",
    comment: "Hydraulic press is leaking oil, waiting for a spare seal.",
  },
];

function buildSampleDowntimeRows(now: Date): SampleDowntimeRow[] {
  const nowMs = now.getTime();
  return sampleDowntimeTemplates.map((template) => {
    const startMs = nowMs - template.startMinutesAgo * MINUTE_MS;
    return {
      line: template.line,
      startDate: new Date(startMs).toISOString(),
      endDate:
        template.durationMinutes === null
          ? null
          : new Date(startMs + template.durationMinutes * MINUTE_MS).toISOString(),
      cause: template.cause,
      comment: template.comment,
    };
  });
}

export function seedSampleDowntimesIfEmpty(now: Date = new Date()): number {
  const countDowntimeRows = db.prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM downtimes");
  const insertSampleDowntimeRow = db.prepare<[SampleDowntimeRow]>(`
    INSERT INTO downtimes (line, start_date, end_date, cause, comment)
    VALUES (@line, @startDate, @endDate, @cause, @comment)
  `);
  const insertSampleDowntimesWhenEmpty = db.transaction((): number => {
    const existingCount = countDowntimeRows.get()?.count ?? 0;
    if (existingCount > 0) {
      return 0;
    }
    const rows = buildSampleDowntimeRows(now);
    for (const row of rows) {
      insertSampleDowntimeRow.run(row);
    }
    return rows.length;
  });
  return insertSampleDowntimesWhenEmpty();
}
