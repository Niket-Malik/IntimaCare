# Secure migration to Cloudflare D1

## Current production boundary

IntimaYucare is live on `https://intimayucare.com` with private Worker `intimacare-backend`, existing D1 `intimacare` and Pages gateway `intimacare-clinic`. Phase 2 preflight confirmed UUID and migrations 0001–0007. No import, schema migration, data copy or credential change is required for Phase 2. Use [current release and rollback](DEPLOYMENT_GUIDE.md). The original migration plan and older partial-review notes below are historical and must not be rerun against production.

## Current scope and status — supersedes historical preparation notes

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

OAuth is External / In production; the bilingual Google Privacy release is recorded live and final Branding submission is under review. Homepage ownership review/Publish branding remain with Google; no new Google check occurred here. [Current evidence and pending work](DEPLOYMENT_STATUS.md). Earlier preparation/status statements below are historical and must not override this section.


## Owner verification update — 18 December 2026

**Complete — manually verified by the owner:** live booking/Turnstile; both doctor profiles, photos, experience and specialization; privacy identity/contact, retention duration and under-18 policy; backup/recovery including off-device backup and recovery-key restoration; Android/PWA installation, offline behavior and completed device checks including Android push; and current Cloudflare usage/billing. Codex has not independently repeated these checks for this documentation update. No application, live data, cloud setting, booking/indexing configuration or deployment change was made. See [current status](DEPLOYMENT_STATUS.md) for evidence boundaries and remaining Google indexing/OAuth items. Setup/migration instructions below are reference procedures, not tasks to repeat completed work.


This is an operator plan. It does not transfer data or authorize a deployment.
The initial migration was performed behind closed booking/indexing/gateway controls.
The owner subsequently approved opening booking and public indexing. Do not apply
the historical preflight steps to overwrite current production records. Never put
exports, credentials, private recovery archives or private patient files in GitHub.

## Migration status

The approved clinic records have been imported into the production D1 database.
Aggregate counts and foreign-key integrity were verified. Sessions, push
subscriptions, audit history and transient authentication records were excluded.
The private backend has no public routes. The Pages gateway is deployed and live.
See [current deployment status](DEPLOYMENT_STATUS.md) for release and verification evidence.

The import used a doctor hash marker for a one-time upgrade. After successful
password and TOTP or recovery-code verification, the backend rehashes it with
the production pepper. The original TOTP enrollment remains in place. The
production pepper is protected by Windows user DPAPI in the local application
data directory. Maintain a separate approved recovery copy of that secret.

The existing TOTP and VAPID keys are configured as Worker secrets. A managed
Turnstile widget for the Pages hostname and the Google OAuth client credentials
are configured on the private Worker. The owner confirmed production doctor
password/TOTP login, first/returning Google login, booking/Turnstile and real-device
push checks. The installed Android patient notification fix is also owner-verified.
Read-only Console review on 19 December 2026 found the matched production-configured
client External / Testing; approved Branding links are now saved, and Publish app is enabled but was not clicked.
No credential/client change, login test or migration was performed. See
[OAuth audience evidence and identification limits](OAUTH_AUDIENCE_REVIEW.md).

## Local preflight

1. Identify the active local D1 binding in `wrangler.jsonc`. Take a consistent
   snapshot using the local D1 export mechanism while writes are paused.
   Keep plaintext only on a restricted encrypted volume outside the repository.
2. Encrypt the snapshot using `scripts/backup.mjs` and a privately entered,
   high-entropy passphrase. Restore into an isolated local database and compare
   schema versions, row counts and foreign-key checks. Keep the encrypted
   backup and recovery keys in separate approved vaults.
3. Validate the clinic settings against `clinicSchema`, including both doctor
   profiles, services and contact settings. Profile photos in this application
   are HTTPS URLs. Verify each configured URL is approved for public access and
   remains available. Any external photo hosting needs separate review.
4. Check the source password hashing scheme and decrypt the doctor TOTP value
   locally using the original key. Report only success or failure. Never print
   passwords, TOTP seeds, recovery codes, tokens or patient details.

## Authentication continuity

The local configuration has no valid password pepper configured. The current
production login requires one. A new pepper cannot verify an unpeppered
password hash. Confirm the source hash's provenance before proceeding.

For an unpeppered doctor hash, prefer a local, privately entered copy of the
existing password. A reviewed offline tool must verify it against the source
hash, then generate a new hash with the production pepper. Keep the password
unchanged and never print or transmit it. The tool must be tested with dummy
credentials before use. The original TOTP enrollment remains intact.

If the existing password is unavailable, a separately reviewed alternative is
a temporary per-account legacy scheme marker for the migrated doctor only.
Verify the legacy password and existing TOTP or recovery code under normal
rate limits, then rehash with the production pepper and remove the marker
atomically. Never disable TOTP or accept a general unpeppered fallback.
Test failed passwords, replayed TOTP codes, recovery codes and concurrent
logins with dummy data.

If the source uses a pepper, retain that exact secret in the approved secret
vault and configure it on the backend. Keep the original TOTP wrapping key
as a Worker secret, or re-encrypt the seed locally under an approved new key
after verifying decryption. If the original local fallback was used, derive
the wrapping key according to `backend/security.ts` privately. Do not copy
the bootstrap key into source control. Verify the resulting encrypted seed
with a dummy rehearsal before any live import.

## Data selection

- Preserve user IDs, role, password hash, encrypted TOTP and replay counter,
  Google subject bindings, and valid doctor recovery hashes and expiry.
- Preserve appointment IDs, user relationships, guest access hashes, state,
  timestamps and consent versions. Preserve the validated clinic content and
  both public profiles. Review audit history for retention and import it if
  approved.
- Do not migrate active sessions, OAuth attempts, rate-limit counters, pending
  push deliveries or browser push subscriptions. Sessions and subscriptions
  belong to the old origin. Sign in and subscribe again on the new origin.
- Preserve the existing VAPID keys if approved for production. Transfer
  production OAuth, Turnstile, TOTP, pepper and VAPID secrets through
  Cloudflare's secret mechanism only after explicit approval for each
  confidential category. Keep them out of logs and build variables.

## Rehearsal and production

1. Rehearse locally against an isolated, migrated D1-compatible database with
   synthetic records first. Validate schema, foreign keys, uniqueness, booking
   conflict triggers, profile rendering and authentication continuity.
2. Prepare a data-only import against the already migrated schema. The service
   migration has created a content row, so handle that row explicitly. Preserve
   the source content and IDs. Avoid importing schema or migration history.
   Insert parent records before dependent records. Account for D1 statement
   size limits and test the exact import on an isolated copy.
3. Obtain explicit approval to transfer confidential clinic and patient data
   to the named Cloudflare D1 database. Confirm its ID and empty user and
   appointment counts immediately before import. Capture a D1 recovery
   bookmark and a private encrypted backup. Use an access-controlled temporary
   file and the authenticated Wrangler D1 import over HTTPS. Never print the
   SQL or include it in shell history. Stop on any unexpected target or count.
4. Compare aggregate counts and integrity checks after import. Verify doctor
   password and TOTP with the doctor present, appointment history and public
   content. Do not expose patient data in logs. Keep the gateway closed until
   authentication, OAuth and push checks pass.
5. If verification fails, keep the site closed. Investigate using the backup
   and recovery bookmark. Any restore or replacement of production data needs
   explicit approval. Remove temporary plaintext using the clinic's approved
   cleanup procedure and record only non-sensitive verification results.

Cloudflare references

- [D1 import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)

Latest approved Terms/Google update (19 December 2026): bilingual Terms were deployed from `2ffa66a` and checked live; existing Privacy Policy and D1 records are unchanged. Only the three approved Branding URLs were saved/reopened. Audience remains External / Testing; Publish app is enabled, and publication/review/scopes still require separate approval. See [current evidence](OAUTH_AUDIENCE_REVIEW.md).
