# Database schema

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
