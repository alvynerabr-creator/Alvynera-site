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

-- A renewable session keeps its original login time and a stable revocation ID.
-- A replacement key becomes current only after the browser presents it.
CREATE TABLE IF NOT EXISTS session_tokens (
 session_id TEXT PRIMARY KEY REFERENCES logins(id) ON DELETE CASCADE,
 active_hash TEXT NOT NULL UNIQUE, pending_hash TEXT UNIQUE,
 previous_hash TEXT UNIQUE, previous_until INTEGER NOT NULL DEFAULT 0
);

-- Login v2. Existing sessions keep their original expiry. No plaintext passwords or OTPs.
CREATE TABLE IF NOT EXISTS credentials(
 sub TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 display TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL,
 owner TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
 totp TEXT, last_step INTEGER NOT NULL DEFAULT -1, mail INTEGER NOT NULL DEFAULT 0,
 codes TEXT, created INTEGER NOT NULL
);
-- An address suggested by Microsoft is not a password login or a unique claim.
CREATE TABLE IF NOT EXISTS pending_emails(
 sub TEXT PRIMARY KEY REFERENCES credentials(sub) ON DELETE CASCADE,
 email TEXT NOT NULL COLLATE NOCASE
);
CREATE TABLE IF NOT EXISTS challenges(
 id TEXT PRIMARY KEY, sub TEXT NOT NULL, email TEXT NOT NULL, device TEXT NOT NULL,
 method TEXT NOT NULL, revision INTEGER NOT NULL, remember INTEGER NOT NULL,
 expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS challenges_expires ON challenges(expires);
CREATE TABLE IF NOT EXISTS known_browsers(
 sub TEXT NOT NULL, device TEXT NOT NULL, until_ms INTEGER NOT NULL, PRIMARY KEY(sub,device)
);
CREATE TABLE IF NOT EXISTS auth_drafts(
 id TEXT PRIMARY KEY, sub TEXT NOT NULL, payload TEXT NOT NULL, expires INTEGER NOT NULL,
 tries INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS drafts_exp ON auth_drafts(expires);
CREATE TABLE IF NOT EXISTS auth_rate(
 id TEXT PRIMARY KEY, count INTEGER NOT NULL, until_ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_exp ON auth_rate(until_ms);
CREATE TABLE IF NOT EXISTS auth_sessions(
 id TEXT PRIMARY KEY REFERENCES logins(id) ON DELETE CASCADE,
 device TEXT NOT NULL, method TEXT NOT NULL, confirmed INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS security_events (
 id TEXT PRIMARY KEY, sub TEXT NOT NULL, action TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS security_account ON security_events(sub,at);
CREATE INDEX IF NOT EXISTS security_time ON security_events(at);

-- Verification is separate from login factors. Keep no code, phone or document here.
CREATE TABLE IF NOT EXISTS contact_proofs (
 sub TEXT NOT NULL REFERENCES credentials(sub) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('email','sms')),
 verified_at INTEGER NOT NULL,
 PRIMARY KEY(sub,kind)
);

-- Contact addresses and provider identifiers are independent. Keep saved phones encrypted.
CREATE TABLE IF NOT EXISTS provider_addresses(
 sub TEXT PRIMARY KEY REFERENCES credentials(sub) ON DELETE CASCADE,
 email TEXT NOT NULL COLLATE NOCASE
);
CREATE TABLE IF NOT EXISTS saved_phones(
 sub TEXT PRIMARY KEY REFERENCES credentials(sub) ON DELETE CASCADE,
 box TEXT NOT NULL
);
