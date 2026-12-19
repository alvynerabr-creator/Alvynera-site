CREATE TABLE IF NOT EXISTS attempts (
 id TEXT PRIMARY KEY, nonce TEXT NOT NULL, verifier TEXT NOT NULL, remember INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS logins (
 id TEXT PRIMARY KEY, sub TEXT NOT NULL, email TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_accounts ON logins(sub, expires);
CREATE INDEX IF NOT EXISTS expires_attempts ON attempts(expires);
CREATE INDEX IF NOT EXISTS expires_logins ON logins(expires);

CREATE TABLE IF NOT EXISTS login_activity(
 id TEXT PRIMARY KEY, sub TEXT NOT NULL, link TEXT UNIQUE NOT NULL, device TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS devices ON login_activity(sub,created);
