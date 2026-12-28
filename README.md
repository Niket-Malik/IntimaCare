# IntimaYucare

Production website: [intimayucare.com](https://intimayucare.com/en). See the [custom-domain cutover report](docs/CUSTOM_DOMAIN_CUTOVER.md). The Phase 2 redesign is prepared on the dedicated branch and requires separate production release approval. See [Phase 2 design and release notes](docs/PHASE_2_REDESIGN.md).

IntimaYucare is a bilingual appointment-request website for one Ayurvedic doctor and clinic. Patients can book as guests or sign in with Google for appointment history. The doctor reviews requests, manages the calendar and clinic content, and exports appointment data.

Development defaults include a sample schedule, two configurable public doctor profiles and twelve consultation topics grouped into Men, Women and Couples. The existing four Men topics are preserved. Services and bilingual descriptions are editable in Website Content. Use dummy information while testing. The exact default Demo notice is hidden only in explicit localhost development; stored content and production notices remain unchanged.

See [categorized services](docs/SERVICE_CATEGORIES.md) and [local development notice behavior](docs/LOCAL_DEVELOPMENT.md).

## Run locally

Use Node.js 24 and npm.

```powershell
npm ci
npm run db:local
npm start
```

Open [IntimaYucare](http://localhost:8787/en). For a local doctor account, follow [Installation](docs/INSTALLATION.md).

## Architecture

- `frontend/src` contains React and TypeScript pages, Tailwind styles, i18next translations, Radix Dialog components with shadcn-style composition, Driver.js, Lucide and the lazy-loaded FullCalendar portal.
- `frontend/public` holds the manifest, service worker, original clinic artwork, icons and offline fallback.
- `backend` contains the Hono Worker, public React server rendering, D1 queries, access controls and Web Push.
- `shared` contains bilingual clinic defaults, time calculations and Zod validation.
- `migrations`, `scripts`, `tests` and `screenshots` contain the schema, operational tooling and local verification artifacts.

Scope exclusions include live availability, public appointment identifiers, rescheduling, staff roles, prescriptions, map embeds, paid messaging and payment integration. The portal uses clinic-approved requests and a conflict check at approval time.

## Guides

- [Current deployment status and remaining work](docs/DEPLOYMENT_STATUS.md)
- [Installation](docs/INSTALLATION.md)
- [Google Sign-In configuration](docs/GOOGLE_SIGN_IN.md)
- [Doctor and patient push notifications](docs/PUSH_NOTIFICATIONS.md)
- [Cloudflare deployment](docs/DEPLOYMENT_GUIDE.md)
- [Pages gateway preparation and approval controls](docs/PAGES_GATEWAY.md)
- [Doctor guide](docs/DOCTOR_USER_GUIDE.md) and [patient guide](docs/PATIENT_USER_GUIDE.md)
- [SEO and Google setup](docs/SEO_SETUP_GUIDE.md)
- [Security and privacy](docs/SECURITY_GUIDE.md)
- [Backup and restore](docs/BACKUP_AND_RESTORE.md)
- [Hosting and database migration](docs/MIGRATION_GUIDE.md)
- [Database schema](docs/DATABASE_SCHEMA.md) and [HTTP API](docs/API_DOCUMENTATION.md)
- [Test results](docs/TESTING_REPORT.md) and [launch checklist](docs/PRODUCTION_READINESS_CHECKLIST.md)

See [LICENSE](LICENSE) for source-code licensing and [artwork notes](docs/ASSETS.md) for asset provenance.


See the [operations handover and unpublished bilingual privacy draft](docs/OPERATIONS_HANDOVER.md) for consolidated request-handling, retention, incident and recovery procedures. The owner manually verified booking/Turnstile, clinic profiles/photos, privacy details, backup/key recovery, Android/PWA/offline/device checks and current Cloudflare usage/billing complete on 18 December 2026. These are owner confirmations, not independent Codex retests; see the deployment status for remaining indexing/OAuth items.

The current release corrects service Add buttons to use independent category limits (12 each), validates required bilingual titles/summaries, and updates signed-in booking confirmation to use Appointment History and optional notification settings. Guest private-link confirmation is preserved. See [release status](docs/DEPLOYMENT_STATUS.md).

Google OAuth: **External / In production**; Branding URLs/logo/basic scopes saved, final verification successfully submitted and **under review**. Homepage ownership review is pending; Publish branding is not enabled in the last recorded check. Bilingual Privacy disclosure is live. Backup automation/additional retention cleanup are out of scope, not blockers. [Latest evidence and pending work](docs/DEPLOYMENT_STATUS.md).

Approved English/Hindi Terms were committed/pushed and deployed from `2ffa66a`; live mobile/desktop text and Privacy links passed. That Terms release preserved the then-current Privacy Policy and stored records; the later cc9acfd release added the approved Google disclosure. [Terms release evidence](docs/TERMS_OF_USE.md).
