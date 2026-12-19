# Database schema

Services remain inside the existing clinic `content.data` JSON. Each service now includes a validated `category` (`men`, `women`, `couples`) plus bilingual title, summary and detail. Legacy services are preserved as Men and new suggested topics are supplied by the read adapter; the editor saves them back through the existing API. No new tables or SQL migration are required. See [service compatibility](SERVICE_CATEGORIES.md).

D1 uses SQLite and the versioned migrations in `migrations`. Bindings and prepared statement construction are in `backend/db.ts`.

| Table | Purpose |
| --- | --- |
| users | Original patient IDs and provider subjects, plus doctor credentials. A partial unique index permits one doctor. |
| sessions | Hashed session tokens, users and expirations. |
| recovery | Hashed, expiring doctor recovery tokens. |
| google_attempts | Short-lived hashed state and browser binding with PKCE and OIDC nonce. |
| content | One validated bilingual settings document with two independent public doctor profiles and an update time. Older single-profile settings are read as the first profile. |
| appointments | Internal appointment IDs, optional user association, guest digest, idempotency data, duration, fee, workflow state and consent version. |
| audit | Administrative and cancellation actions with timestamps and internal subject identifiers. |
| limits | Expiring counters keyed by a digest. |
| push_subscriptions | Device endpoints, encryption keys and language bound to the single doctor or a patient account. |
| push_deliveries | Unique event and endpoint pairs for doctor booking alerts and patient decisions, with delivery outcome. |

Appointment dates and minute offsets represent Asia/Kolkata wall time. Event timestamps use Unix milliseconds. Pending requests can overlap. The two SQLite triggers reject conflicting accepted intervals on insert and update. The booking window derives from clinic hours without revealing database availability.

Retention controls delete appointments older than the selected appointment date and clean up expired sessions, recovery tokens, rate counters and old audits. Clinic operators handle account deletion using a reviewed procedure and retain a backup only for the approved duration.

Service Add/confirmation release: service limits are now 12 per category (36 total), enforced on validated JSON content saves. Required titles/summaries are bilingual; details are optional. Incomplete legacy entries remain readable. This requires no SQL migration, appointment field, subscription-table change or production content rewrite. Confirmation status reads the existing subscription table without changing it.
