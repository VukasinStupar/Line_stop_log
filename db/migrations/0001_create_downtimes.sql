CREATE TABLE IF NOT EXISTS downtimes (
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
  CHECK (end_date IS NULL OR end_date > start_date)
) STRICT;

CREATE INDEX IF NOT EXISTS downtimes_line_start_date_index ON downtimes (line, start_date);

CREATE INDEX IF NOT EXISTS downtimes_start_date_index ON downtimes (start_date);
