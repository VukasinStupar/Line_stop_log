CREATE TABLE downtimes_with_duration_limit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line INTEGER NOT NULL CHECK (line IN (1, 2, 3)),
  start_date TEXT NOT NULL CHECK (start_date IS strftime('%Y-%m-%dT%H:%M:%fZ', start_date)),
  end_date TEXT CHECK (end_date IS strftime('%Y-%m-%dT%H:%M:%fZ', end_date)),
  cause TEXT NOT NULL CHECK (
    cause IN (
      'mechanical_failure',
      'material_shortage',
      'overload',
      'quality_issue',
      'planned_maintenance',
      'other'
    )
  ),
  comment TEXT,
  CHECK (end_date IS NULL OR end_date > start_date),
  CHECK (end_date IS NULL OR end_date <= strftime('%Y-%m-%dT%H:%M:%fZ', start_date, '+7 days'))
) STRICT;

INSERT INTO downtimes_with_duration_limit (id, line, start_date, end_date, cause, comment)
SELECT id, line, start_date, end_date, cause, comment FROM downtimes;

DELETE FROM sqlite_sequence WHERE name = 'downtimes_with_duration_limit';

INSERT INTO sqlite_sequence (name, seq)
SELECT 'downtimes_with_duration_limit', seq FROM sqlite_sequence WHERE name = 'downtimes';

DROP TABLE downtimes;

ALTER TABLE downtimes_with_duration_limit RENAME TO downtimes;

CREATE INDEX downtimes_line_start_date_index ON downtimes (line, start_date);

CREATE INDEX downtimes_start_date_index ON downtimes (start_date);
