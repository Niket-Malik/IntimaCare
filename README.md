# IntimaCare

IntimaCare is a bilingual appointment-request website for one Ayurvedic doctor and clinic. Patients can book as guests or sign in with Google for appointment history. The doctor reviews requests, manages the calendar and clinic content, and exports appointment data.

The local database starts with a demo schedule, configurable service descriptions, blank contact details and a clearly identified doctor profile. Use dummy information while testing.

## Run locally

Use Node.js 24 and npm.

```powershell
npm ci
npm run db:local
npm start
```

Open [IntimaCare](http://localhost:8787/en). For a local doctor account, follow [Installation](docs/INSTALLATION.md).

## Architecture

- `frontend/src` contains React and TypeScript pages, Tailwind styles, i18next translations, Radix Dialog components with shadcn-style composition, Driver.js, Lucide and the lazy-loaded FullCalendar portal.
- `frontend/public` holds the manifest, service worker, original clinic artwork, icons and offline fallback.
- `backend` contains the Hono Worker, public React server rendering, D1 queries, access controls and Web Push.
- `shared` contains bilingual clinic defaults, time calculations and Zod validation.
- `migrations`, `scripts`, `tests` and `screenshots` contain the schema, operational tooling and local verification artifacts.

Scope exclusions include live availability, public appointment identifiers, rescheduling, staff roles, prescriptions, map embeds, paid messaging and payment integration. The portal uses clinic-approved requests and a conflict check at approval time.

## Guides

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

