-- Likya Menü: venues, their menus, and the people who manage them.
-- Localized text is stored as JSON objects keyed by language code, e.g. {"tr":"Humus","en":"Hummus"}.

CREATE TABLE venues (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  langs TEXT NOT NULL DEFAULT '["tr"]',
  default_lang TEXT NOT NULL DEFAULT 'tr',
  info TEXT NOT NULL DEFAULT '{}',
  published INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL DEFAULT '{}',
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX categories_venue ON categories(venue_id, sort);

CREATE TABLE items (
  id TEXT PRIMARY KEY,
  venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '{}',
  price_cents INTEGER,
  allergens TEXT NOT NULL DEFAULT '[]',
  tags TEXT NOT NULL DEFAULT '[]',
  sold_out INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE INDEX items_category ON items(category_id, sort);
CREATE INDEX items_venue ON items(venue_id);

-- Passwords are never stored or sent in plain text: accounts start with a one-time setup link.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  pass_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'owner')),
  venue_id TEXT REFERENCES venues(id) ON DELETE SET NULL,
  setup_token_hash TEXT,
  setup_expires INTEGER,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX users_setup ON users(setup_token_hash);
CREATE INDEX users_venue ON users(venue_id);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);
