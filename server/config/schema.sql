CREATE TABLE IF NOT EXISTS scans (
  id SERIAL PRIMARY KEY,
  image_name TEXT,
  method TEXT NOT NULL,
  raw_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT
);

CREATE TABLE IF NOT EXISTS recommendations (
  id SERIAL PRIMARY KEY,
  scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT,
  reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_books_scan ON books(scan_id);
CREATE INDEX IF NOT EXISTS idx_recs_scan ON recommendations(scan_id);
