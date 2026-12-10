import { db } from "../src/db/client";

type SampleDowntime = {
  line: number;
  startDate: string;
  endDate: string | null;
  cause: string;
  comment: string | null;
};

const sampleDowntimes: SampleDowntime[] = [
  {
    line: 1,
    startDate: "2026-12-01T06:15:00.000Z",
    endDate: "2026-12-01T06:52:00.000Z",
    cause: "mechanical_failure",
    comment: "Conveyor belt bearing overheated and was replaced.",
  },
  {
    line: 2,
    startDate: "2026-12-02T09:30:00.000Z",
    endDate: "2026-12-02T09:48:00.000Z",
    cause: "material_shortage",
    comment: null,
  },
  {
    line: 3,
    startDate: "2026-12-03T13:00:00.000Z",
    endDate: "2026-12-03T15:45:00.000Z",
    cause: "planned_maintenance",
    comment: "Scheduled lubrication and sensor calibration.",
  },
  {
    line: 1,
    startDate: "2026-12-05T22:10:00.000Z",
    endDate: "2026-12-07T00:15:00.000Z",
    cause: "quality_issue",
    comment: "Batch rejected at final inspection, line held until root cause was found.",
  },
  {
    line: 2,
    startDate: "2026-12-08T11:05:00.000Z",
    endDate: "2026-12-08T11:50:00.000Z",
    cause: "overload",
    comment: null,
  },
  {
    line: 3,
    startDate: "2026-12-09T17:20:00.000Z",
    endDate: "2026-12-09T18:25:00.000Z",
    cause: "other",
    comment: "Power outage in hall B.",
  },
  {
    line: 2,
    startDate: "2026-12-10T07:40:00.000Z",
    endDate: null,
    cause: "mechanical_failure",
    comment: "Hydraulic press leaking, waiting for spare seal.",
  },
];

const insertSampleDowntime = db.prepare<SampleDowntime>(`
  INSERT INTO downtimes (line, start_date, end_date, cause, comment)
  VALUES (@line, @startDate, @endDate, @cause, @comment)
`);

const insertAllSampleDowntimes = db.transaction((downtimes: SampleDowntime[]) => {
  for (const downtime of downtimes) {
    insertSampleDowntime.run(downtime);
  }
});

function seed(): void {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM downtimes").get() as { count: number };

  if (count > 0) {
    console.log(`Skipped seeding: downtimes already contains ${count} row(s)`);
    return;
  }

  insertAllSampleDowntimes(sampleDowntimes);
  console.log(`Seeded ${sampleDowntimes.length} downtimes`);
}

seed();
