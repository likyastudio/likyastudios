-- Daily AI accounting: a global neuron budget (kept under Cloudflare's free allocation)
-- and per-venue counts for the owners' daily limit. Days are UTC dates (YYYY-MM-DD).
CREATE TABLE ai_daily (
  day TEXT PRIMARY KEY,
  neurons INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE ai_venue_daily (
  venue_id TEXT NOT NULL,
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (venue_id, day, kind)
);
