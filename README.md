# IntimaYucare

![IntimaYucare Logo B](frontend/public/icon-192.png)

IntimaYucare is a bilingual Ayurvedic clinic appointment-request website. Patients may request appointments as guests or sign in with Google. One authorized doctor account manages booking decisions, the calendar, clinic timings, services, both doctor profiles and website content.

**Production website:** [English](https://intimayucare.com/en) · [हिन्दी](https://intimayucare.com/hi). The sole canonical origin is `https://intimayucare.com`. The [GitHub repository](https://github.com/Niket-Malik/IntimaYucare) is IntimaYucare. The existing Pages project `intimacare-clinic`, backend Worker `intimacare-backend`, and D1 database `intimacare` are kept for compatibility.

[Production polish and repository identity](docs/PRODUCTION_POLISH.md) documents the hotfix and compatibility exceptions.

## Local development

Use Node.js 24, npm and Git. With dummy data only:

```powershell
npm ci
npm run db:local
npm start
```

Open [localhost:8787/en](http://localhost:8787/en) or [localhost:8787/hi](http://localhost:8787/hi). Follow [Installation](docs/INSTALLATION.md) for local `.dev.vars`, doctor setup and optional Google/Push configuration. Build before browser or gateway tests. Never commit `.dev.vars`, database files, credentials, patient information or backups.

## Architecture

Browser → Cloudflare Pages gateway (custom domain) → private Hono Worker → D1. The backend serves React SSR and static Vite assets, same-origin APIs, appointment/session processing and Web Push. `frontend/src` is React/TypeScript with bilingual i18next, Tailwind, Radix, Driver.js, Lucide and FullCalendar. `shared` holds validation and reusable clinic data. `migrations` holds immutable SQL history, `scripts` contains approved operational tools and `tests` contains isolated fixtures. `frontend/public` contains the Logo B icon, hero artwork, manifest and offline fallback.

The active production configuration is `wrangler.backend.jsonc` and `pages/wrangler.jsonc`. Use `wrangler.jsonc` for local development. Production approvals are commit-specific. Automatic release is disabled by design; GitHub workflow verifies source without deploying. See [release procedure and rollback](docs/DEPLOYMENT_GUIDE.md).

## Documentation index

| Area | Guides |
| --- | --- |
| Current release and readiness | [Deployment status](docs/DEPLOYMENT_STATUS.md) · [Readiness checklist](docs/PRODUCTION_READINESS_CHECKLIST.md) · [Phase 2 release](docs/PHASE_2_REDESIGN.md) |
| Design and brand | [Assets and Figma provenance](docs/ASSETS.md) |
| Local setup | [Installation and environment](docs/INSTALLATION.md) · [Local display behavior](docs/LOCAL_DEVELOPMENT.md) |
| Production architecture and release | [Deployment guide](docs/DEPLOYMENT_GUIDE.md) · [Pages gateway](docs/PAGES_GATEWAY.md) |
| D1 and API | [Database schema](docs/DATABASE_SCHEMA.md) · [HTTP API](docs/API_DOCUMENTATION.md) · [Secure data migration](docs/SECURE_DATA_MIGRATION.md) · [Hosting migration](docs/MIGRATION_GUIDE.md) |
| Accounts and appointment workflows | [Google Sign-In](docs/GOOGLE_SIGN_IN.md) · [OAuth review history](docs/OAUTH_AUDIENCE_REVIEW.md) · [Doctor guide](docs/DOCTOR_USER_GUIDE.md) · [Patient guide](docs/PATIENT_USER_GUIDE.md) · [Service categories](docs/SERVICE_CATEGORIES.md) |
| PWA and notifications | [Device setup and Web Push](docs/PUSH_NOTIFICATIONS.md) |
| Privacy and security | [Security](docs/SECURITY_GUIDE.md) · [Terms](docs/TERMS_OF_USE.md) · [Lifecycle and retention](docs/RETENTION_IMPLEMENTATION.md) |
| Operations and disaster recovery | [Backup and restore](docs/BACKUP_AND_RESTORE.md) · [Operations handover](docs/OPERATIONS_HANDOVER.md) |
| SEO | [Search setup](docs/SEO_SETUP_GUIDE.md) · [Search Console evidence](docs/SEARCH_CONSOLE_STATUS.md) · [Public indexing history](docs/PUBLIC_INDEXING_PLAN.md) |
| Testing and releases | [Testing report](docs/TESTING_REPORT.md) · [December 19 release](docs/FULL_RELEASE_2026-12-19.md) · [Phase 1 cutover](docs/CUSTOM_DOMAIN_CUTOVER.md) |

See [LICENSE](LICENSE) for licensing. Production release smoke checks and manual follow-up status are recorded in [Deployment status](docs/DEPLOYMENT_STATUS.md).
