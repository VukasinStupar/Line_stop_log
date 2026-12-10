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
    startMinutesAgo: 8940,
    durationMinutes: 37,
    cause: "mechanical_failure",
    comment: "Conveyor belt bearing seized and had to be replaced.",
  },
  {
    line: 1,
    startMinutesAgo: 8820,
    durationMinutes: 25,
    cause: "material_shortage",
    comment: "No cardboard boxes at the packing station, waited for a pallet from the warehouse.",
  },
  {
    line: 2,
    startMinutesAgo: 7800,
    durationMinutes: 18,
    cause: "material_shortage",
    comment: "Ran out of steel coils, waited for the next delivery from the warehouse.",
  },
  {
    line: 2,
    startMinutesAgo: 7778,
    durationMinutes: 22,
    cause: "mechanical_failure",
    comment: "Coil feeder clamp cracked and was replaced by maintenance.",
  },
  {
    line: 3,
    startMinutesAgo: 6180,
    durationMinutes: 165,
    cause: "planned_maintenance",
    comment: "Scheduled lubrication of the press and calibration of the line sensors.",
  },
  {
    line: 3,
    startMinutesAgo: 5880,
    durationMinutes: 20,
    cause: "material_shortage",
    comment: "Stator packs for the motor assembly were not delivered to the line on time.",
  },
  {
    line: 1,
    startMinutesAgo: 4520,
    durationMinutes: 26 * 60 + 5,
    cause: "quality_issue",
    comment: "Welds failed final inspection, line held until the root cause was found.",
  },
  {
    line: 2,
    startMinutesAgo: 3380,
    durationMinutes: 45,
    cause: "overload",
    comment: "Motor drive tripped on overcurrent after the line ran above rated speed.",
  },
  {
    line: 2,
    startMinutesAgo: 3180,
    durationMinutes: 90,
    cause: "planned_maintenance",
    comment: "Scheduled replacement of the hydraulic filters and oil change.",
  },
  {
    line: 3,
    startMinutesAgo: 2980,
    durationMinutes: 65,
    cause: "other",
    comment: "Power outage in hall B stopped the line until the supply was restored.",
  },
  {
    line: 1,
    startMinutesAgo: 1530,
    durationMinutes: 95,
    cause: "material_shortage",
    comment: "Packaging film was not delivered to the line on time.",
  },
  {
    line: 1,
    startMinutesAgo: 1430,
    durationMinutes: 12,
    cause: "overload",
    comment: "Too many parts released after the restart, the infeed overloaded and tripped.",
  },
  {
    line: 3,
    startMinutesAgo: 600,
    durationMinutes: 52,
    cause: "quality_issue",
    comment: "Paint thickness out of tolerance, parts were reworked and the sprayer adjusted.",
  },
  {
    line: 3,
    startMinutesAgo: 541,
    durationMinutes: 15,
    cause: "overload",
    comment: "Reworked parts overloaded the paint booth conveyor, line paused to clear the backlog.",
  },
  {
    line: 3,
    startMinutesAgo: 380,
    durationMinutes: 35,
    cause: "mechanical_failure",
    comment: "Gripper on the assembly robot broke and was replaced.",
  },
  {
    line: 2,
    startMinutesAgo: 330,
    durationMinutes: 25,
    cause: "quality_issue",
    comment: "Pump housings failed the leak test, line stopped until the casting batch was checked.",
  },
  {
    line: 1,
    startMinutesAgo: 240,
    durationMinutes: 30,
    cause: "other",
    comment: "Fire alarm drill, the hall was evacuated and the line stopped.",
  },
  {
    line: 2,
    startMinutesAgo: 140,
    durationMinutes: null,
    cause: "mechanical_failure",
    comment: "Hydraulic press is leaking oil, waiting for a spare seal.",
  },
  {
    line: 1,
    startMinutesAgo: 45,
    durationMinutes: null,
    cause: "quality_issue",
    comment: "Label printer prints unreadable batch codes, line held until quality approves the fix.",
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

function insertSampleDowntimeRows(now: Date): number {
  const insertSampleDowntimeRow = db.prepare<[SampleDowntimeRow]>(`
    INSERT INTO downtimes (line, start_date, end_date, cause, comment)
    VALUES (@line, @startDate, @endDate, @cause, @comment)
  `);
  const rows = buildSampleDowntimeRows(now);
  for (const row of rows) {
    insertSampleDowntimeRow.run(row);
  }
  return rows.length;
}

export function seedSampleDowntimesIfEmpty(now: Date = new Date()): number {
  const countDowntimeRows = db.prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM downtimes");
  const insertSampleDowntimesWhenEmpty = db.transaction((): number => {
    const existingCount = countDowntimeRows.get()?.count ?? 0;
    if (existingCount > 0) {
      return 0;
    }
    return insertSampleDowntimeRows(now);
  });
  return insertSampleDowntimesWhenEmpty();
}

export type SampleDowntimeResetResult = {
  deletedDowntimes: number;
  seededDowntimes: number;
};

export function replaceAllDowntimesWithSampleData(now: Date = new Date()): SampleDowntimeResetResult {
  const deleteAllDowntimeRows = db.prepare("DELETE FROM downtimes");
  const resetDowntimeIdSequence = db.prepare("DELETE FROM sqlite_sequence WHERE name = 'downtimes'");
  const replaceDowntimesInTransaction = db.transaction((): SampleDowntimeResetResult => {
    const deletedDowntimes = deleteAllDowntimeRows.run().changes;
    resetDowntimeIdSequence.run();
    const seededDowntimes = insertSampleDowntimeRows(now);
    return { deletedDowntimes, seededDowntimes };
  });
  return replaceDowntimesInTransaction();
}
