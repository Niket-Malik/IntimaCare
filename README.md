# IntimaYucare

![IntimaYucare Logo B](frontend/public/icon-192.png)

IntimaYucare is a bilingual Ayurvedic clinic appointment-request website. Patients may request appointments as guests or sign in with Google. One authorized doctor account manages booking decisions, the calendar, clinic timings, services, both doctor profiles and website content.

**Production website:** [English](https://intimayucare.com/en) · [हिन्दी](https://intimayucare.com/hi). The sole canonical origin is `https://intimayucare.com`. The [GitHub repository](https://github.com/Niket-Malik/IntimaYucare) is IntimaYucare.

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

| Guide | Purpose |
| --- | --- |
| [Project status](docs/PROJECT_STATUS.md) | Authoritative task and evidence tracker |
| [Installation](docs/INSTALLATION.md) | Local setup and configuration |
| [User guide](docs/USER_GUIDE.md) | Patient and doctor workflows |
| [Deployment](docs/DEPLOYMENT_GUIDE.md) | Architecture, release and rollback |
| [Database](docs/DATABASE_SCHEMA.md) | D1 schema and migrations |
| [HTTP API](docs/API_DOCUMENTATION.md) | Routes and access |
| [Security](docs/SECURITY_GUIDE.md) | Authentication, privacy and retention |
| [PWA and push](docs/PUSH_NOTIFICATIONS.md) | Device setup and troubleshooting |
| [SEO](docs/SEO_SETUP_GUIDE.md) | Canonicals, sitemap and Search Console |
| [Backup](docs/BACKUP_AND_RESTORE.md) | Recovery and rotation planner |
| [Testing](docs/TESTING.md) | Local and CI checks |

Licensed under [MIT](LICENSE). Logo B uses the approved 160×160 vector from Figma node `1:9`; 192/512px icons retain the approved vector on ivory. The hero is the approved editorial still life, with responsive WebP/AVIF variants. Fontsource fonts, Lucide icons and Google sign-in mark retain their applicable attribution and usage terms.
