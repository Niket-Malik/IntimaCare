# HTTP API

The sole production API base is `https://intimayucare.com/api`. JSON routes are relative to `/api`. Send `Content-Type: application/json` and the configured same-origin `Origin` on mutations. Errors return an `error` code translated by the UI. Private responses use `Cache-Control: no-store`.

| Endpoint | Method | Access and purpose |
| --- | --- | --- |
| /me | GET | Return basic role and name for the session. |
| /auth/google/start | POST | Start patient Google OAuth in the requested language. |
| /auth/google/callback | GET | Validate the OAuth callback and establish a patient session. |
| /login, /logout | POST | Sign in as the doctor with a password and TOTP, or end the active session. |
| /setup | POST | Bootstrap the single doctor with a secret and TOTP during first-time setup. |
| /book | POST | Validate schedule, consent and idempotency. Guests pass Turnstile and a generated bearer proof. |
| /guest, /guest/cancel | POST | Read or cancel the request using its secret proof. |
| /history | GET | List appointment history for the signed-in patient. |
| /history/:id/cancel | POST | Cancel an authorized patient appointment within the configured window. |
| /doctor/appointments | GET | Filter by from, to, state and search query. Offset is supported. |
| /doctor/appointments/:id | GET, POST | Load a notification target or accept, decline, cancel or explicitly complete an accepted visit with transition checks. |
| /doctor/appointments/:id/holds | POST | Set or clear the approved legal/unresolved-issue hold fields. |
| /doctor/walk-in | POST | Create an accepted appointment with documented consent. |
| /doctor/content | GET, PUT | Read and manage validated bilingual content and settings. |
| /doctor/export | GET | Export up to 5,000 filtered rows as sanitized CSV. |
| /doctor/audit | GET | Read recent doctor and cancellation actions. |
| /doctor/retention | GET | Preview aggregate retention eligibility, no records removed. |
| /doctor/retention | POST | Former destructive endpoint rejects requests. |
| /push, /push/disable | PUT, POST | Register or remove the signed-in doctor's or patient's device subscription. |
| /push/status | POST | Return configuration and ownership-scoped subscription status. |
| /doctor/push/test | POST | Send a rate-limited encrypted test to the doctor's subscribed device. |

`/doctor/*` requires the Doctor role. Input definitions live in `shared/validation.ts`, `backend/api.ts` and `backend/push.ts`.

Website Content service writes require non-empty, trimmed English/Hindi titles and short descriptions; detailed descriptions may be blank. Invalid service fields return `400 serviceFieldsInvalid` before any content write. The shared limit is 12 services per category (36 total). Legacy incomplete entries remain readable, without deletion. `/push/status` remains an ownership-scoped read operation; confirmation uses it only to check an existing endpoint and never registers one. No booking API or route was added.
