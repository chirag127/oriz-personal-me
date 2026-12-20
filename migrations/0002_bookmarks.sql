-- Owner's pinned pages on chirag127.com. One row (id = 1). pins is a JSON array of root-relative paths.
CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  pins TEXT NOT NULL CHECK (json_valid(pins) AND json_type(pins) = 'array'),
  updated_at TEXT NOT NULL
);
