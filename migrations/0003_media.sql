-- Venue logo + brand colour, and dish photos.
-- Images are resized in the browser before upload (logo ≤ 512 px, photo ≤ 1000 px plus a small thumbnail),
-- so each row stays small enough for D1. Rows no longer referenced are removed by the API.
CREATE TABLE images (
  id TEXT PRIMARY KEY,
  venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  bytes BLOB NOT NULL,
  thumb BLOB,
  created_at INTEGER NOT NULL
);
CREATE INDEX images_venue ON images(venue_id);

ALTER TABLE venues ADD COLUMN logo TEXT;
ALTER TABLE venues ADD COLUMN accent TEXT;
ALTER TABLE items ADD COLUMN photo TEXT;
