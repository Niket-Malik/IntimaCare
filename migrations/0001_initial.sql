CREATE TABLE users (
  id TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('doctor','patient')),
  name TEXT NOT NULL, email TEXT UNIQUE, mobile TEXT UNIQUE, password TEXT NOT NULL,
  totp TEXT, last_totp INTEGER NOT NULL DEFAULT -1, created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX single_doctor ON users(role) WHERE role='doctor';
CREATE TABLE sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX sessions_expiry ON sessions(expires);
CREATE TABLE recovery (
  hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('patient_reset','doctor_backup')), expires INTEGER NOT NULL
);
CREATE INDEX recovery_user ON recovery(user_id,kind);
CREATE TABLE content (
  id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL, updated_at INTEGER NOT NULL
);
CREATE TABLE appointments (
  id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  guest_hash TEXT UNIQUE, request_hash TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
  name TEXT NOT NULL, mobile TEXT NOT NULL, email TEXT, date TEXT NOT NULL,
  start INTEGER NOT NULL, end INTEGER NOT NULL CHECK(end>start AND end<=1440),
  state TEXT NOT NULL CHECK(state IN ('pending','accepted','declined','cancelled')),
  fee TEXT NOT NULL, consent_version TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX appointments_day ON appointments(date,start);
CREATE INDEX appointments_user ON appointments(user_id,created_at);
CREATE INDEX appointments_accepted ON appointments(date,start,end) WHERE state='accepted';
CREATE TRIGGER no_overlapping_insert BEFORE INSERT ON appointments WHEN NEW.state='accepted'
BEGIN
  SELECT RAISE(ABORT,'booking_conflict') WHERE EXISTS (
    SELECT 1 FROM appointments WHERE date=NEW.date AND state='accepted' AND start<NEW.end AND end>NEW.start
  );
END;
CREATE TRIGGER no_overlapping_approval BEFORE UPDATE OF state ON appointments WHEN NEW.state='accepted'
BEGIN
  SELECT RAISE(ABORT,'booking_conflict') WHERE EXISTS (
    SELECT 1 FROM appointments WHERE id<>NEW.id AND date=NEW.date AND state='accepted' AND start<NEW.end AND end>NEW.start
  );
END;
CREATE TABLE audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL, action TEXT NOT NULL,
  subject TEXT, created_at INTEGER NOT NULL
);
CREATE TABLE limits (
  key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX limits_expiry ON limits(expires);
CREATE TABLE push_subscriptions (
  endpoint TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription TEXT NOT NULL, lang TEXT NOT NULL CHECK(lang IN ('en','hi')), created_at INTEGER NOT NULL
);
