-- Latest private JSON snapshot per allowlisted dataset; never publication assets or credentials.
-- Original source evidence remains outside the repository and is not deleted by upload.
CREATE TABLE private_datasets (
  id TEXT PRIMARY KEY CHECK (id IN (
    'gmail-profile', 'gmail-inbox', 'calendar-events',
    'habitica-user', 'habitica-habits', 'habitica-dailies', 'habitica-todos',
    'toggl-recent', 'toggl-summary', 'notion-journal', 'notion-stats',
    'fit-daily', 'fit-sleep', 'maps-places', 'moonreader-books',
    'youtube-recent', 'youtube-stats'
  )),
  data TEXT NOT NULL CHECK (length(CAST(data AS BLOB)) <= 1048576 AND json_valid(data) AND json_type(data) IN ('object', 'array')),
  sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
  updated_at TEXT NOT NULL
);
