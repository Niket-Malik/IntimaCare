# Database schema

Services remain inside the existing clinic `content.data` JSON. Each service now includes a validated `category` (`men`, `women`, `couples`) plus bilingual title, summary and detail. Legacy services are preserved as Men and new suggested topics are supplied by the read adapter; the editor saves them back through the existing API. No new tables or SQL migration are required. See [service compatibility](USER_GUIDE.md).

Production D1 `intimacare` uses SQLite and the versioned migrations in `migrations`. The binding `DB` is defined in `wrangler.backend.jsonc`. Production has all seven migrations `0001`–`0007` on UUID `f91b4924-e622-4a54-ba8b-7883b082b34d`.  Bindings and prepared statement construction are in `backend/db.ts`.

| Table | Purpose |
| --- | --- |
| users | Original patient IDs and provider subjects, plus doctor credentials. A partial unique index permits one doctor. |
| sessions | Hashed session tokens, users and expirations. |
| recovery | Hashed, expiring doctor recovery tokens. |
| google_attempts | Short-lived hashed state and browser binding with PKCE and OIDC nonce. |
| content | One validated bilingual settings document with two independent public doctor profiles and an update time. Older single-profile settings are read as the first profile. |
| appointments | Internal appointment IDs, optional user association, guest digest, idempotency data, duration, fee, workflow state and consent version. |
| appointment_lifecycle | Actual final status/completion timestamps and exception holds, added by migration 0007. |
| audit | Administrative and cancellation actions with timestamps and internal subject identifiers. |
| limits | Expiring counters keyed by a digest. |
| push_subscriptions | Device endpoints, encryption keys and language bound to the single doctor or a patient account. |
| push_deliveries | Unique event and endpoint pairs for doctor booking alerts and patient decisions, with delivery outcome. |

Appointment dates and minute offsets represent Asia/Kolkata wall time. Event timestamps use Unix milliseconds. Pending requests can overlap. The two SQLite triggers reject conflicting accepted intervals on insert and update. The booking window derives from clinic hours without revealing database availability.

`appointment_records` is the view combining base appointments with lifecycle metadata. Accepted remains distinct from completed. Final-status retention starts only at an actual recorded completed/declined/cancelled time; unknown historic times are excluded. The doctor retention report is read-only; the old purge POST is rejected. Account deletion is a clinic-managed procedure. See [approved retention policy and non-destructive preview](SECURITY_GUIDE.md#retention-and-deletion).

The content adapter preserves stored clinic settings and profile records. Service limits are 12 per category (36 total). Required titles and summaries are bilingual; details are optional. Push subscription JSON stores origin for registered devices; unknown-origin entries remain eligible until independently identified.
