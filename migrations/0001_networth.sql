-- Owner-only net worth for chirag127.com. One row (id = 1). data is the JSON document that
-- scripts/upload-networth.mjs writes and GET /api/me/networth returns. Figures never enter the repo.
CREATE TABLE IF NOT EXISTS networth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data TEXT NOT NULL CHECK (json_valid(data) AND json_type(data) = 'object'),
  updated_at TEXT NOT NULL
);
