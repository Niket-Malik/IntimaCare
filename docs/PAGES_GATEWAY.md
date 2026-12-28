# Cloudflare Pages gateway architecture

The canonical production origin is `https://intimayucare.com`. Cloudflare Free Pages and Workers resources keep their original technical identifiers. [Current release and rollback](DEPLOYMENT_GUIDE.md).

| Setting | Value |
| --- | --- |
| Pages project | `intimacare-clinic` |
| Git repository | `Niket-Malik/IntimaYucare` |
| Production deployment branch | `main` (confirmed in deployment listing) |
| Pages root / output | `pages` / `dist` |
| Build command at last setup review | `cd .. && npm ci && npm run build:pages:approved` |
| Automatic production deployment | Disabled at last setup review; verify before future setting changes |
| Production Pages vars | `PUBLIC_ORIGIN=https://intimayucare.com`, `GATEWAY_ENABLED=yes` |
| Service binding | `BACKEND` → `intimacare-backend` |
| Worker vars | `PUBLIC_ORIGIN=https://intimayucare.com`, `GATEWAY_ONLY=yes`, `BOOKING_ENABLED=yes`, `INDEX_PUBLIC=yes` |
| Worker bindings | `DB` → `intimacare`, `ASSETS` → `dist` |
| Worker routing | No public routes, workers.dev or preview URLs in production configuration |

The DNS apex is connected to the existing Pages project. Its default `intimacare-clinic.pages.dev` hostname remains a technical CNAME/project alias; requests at that host reach the origin gate and return 421/noindex. Preview config closes the gateway and has no backend binding. There is no dual-origin app or public Worker endpoint. The forwarding code preserves request method, body, URL, Origin, cookies, redirects and security headers while rejecting foreign origins. Private routes are no-store/noindex. `LOCAL_DEV` belongs only to loopback development.

## Files and deployment boundaries

- `wrangler.jsonc` — local/direct development Worker; keep it separate from production.
- `wrangler.backend.jsonc` — private production backend, D1 and static assets.
- `pages/wrangler.jsonc` — production/preview gateway and bindings.
- `pages/gateway.ts` — origin validation and service forwarding.
- `scripts/build-pages.mjs`, `scripts/approved-pages-build.mjs` — build a minimal gateway output; the latter requires exact 40-character `CF_PAGES_COMMIT_SHA` and `INTIMACARE_APPROVED_SHA` equality. Direct Wrangler upload requires the operator to run the guarded build first.

GitHub's [Verify workflow](../.github/workflows/verify.yml) uses isolated fixtures and performs no release. Build client assets with `npm run build`; the gateway artifact is separate. Deploy only approved commits using [production release steps](DEPLOYMENT_GUIDE.md). Keep Google OAuth, Turnstile, TOTP, password pepper and VAPID credentials in existing Worker secrets. Never copy `.dev.vars` into Pages or client assets.

## Domain and security dependencies

OAuth origin `https://intimayucare.com`, callback `https://intimayucare.com/api/auth/google/callback`; Turnstile host `intimayucare.com`. Canonicals and sitemap derive from the configured origin. PWA manifest scope, service worker and notification links remain same-origin. New installations require separate device permission/subscription after an origin change. New-origin physical-device and login tests are deferred to the owner. Do not change provider settings for an ordinary redesign release.

## Cost and performance

The project uses the existing free-tier resources. No paid service was activated in Phase 2. Free allowances and plan-wide usage can change; use [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) to check current figures before traffic or plan changes. Local SSR measurements are wall-clock simulator measurements, not production CPU or billing evidence. The operator previously confirmed billing; no fresh account-wide bill was audited for this release.

Historical setup and migration evidence is in [Phase 1 cutover](CUSTOM_DOMAIN_CUTOVER.md), [secure migration](SECURE_DATA_MIGRATION.md) and [earlier production release](FULL_RELEASE_2026-12-19.md).

The full earlier configuration inventory, original setup actions and approval stages are also preserved in [the Phase 1 checkpoint version of this guide](https://github.com/Niket-Malik/IntimaYucare/blob/phase-1-intimayucare-domain-migration-complete/docs/PAGES_GATEWAY.md).
