ALTER TABLE users ADD COLUMN google_sub TEXT CHECK(google_sub IS NULL OR role='patient');
ALTER TABLE users ADD COLUMN google_created INTEGER NOT NULL DEFAULT 0 CHECK(google_created IN (0,1));
CREATE UNIQUE INDEX users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;

CREATE TABLE google_link_codes (
  hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL,
  claim TEXT
);
CREATE INDEX google_link_codes_expiry ON google_link_codes(expires);

CREATE TABLE google_attempts (
  state_hash TEXT PRIMARY KEY,
  browser_hash TEXT NOT NULL,
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  lang TEXT NOT NULL CHECK(lang IN ('en','hi')),
  link_hash TEXT,
  expires INTEGER NOT NULL
);
CREATE INDEX google_attempts_expiry ON google_attempts(expires);

-- Keep patient IDs and appointments. Only Google can create new patient sessions.
DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE role='patient');
UPDATE users SET password='' WHERE role='patient';
DELETE FROM recovery WHERE kind='patient_reset';
