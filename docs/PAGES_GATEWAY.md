# Cloudflare Pages gateway deployment

## Current production host — 27 December 2026

The existing Pages project `intimacare-clinic` serves `https://intimayucare.com` as its sole public origin. The default Pages hostname is retained as the DNS target but the application gate rejects requests to it. See [cutover](CUSTOM_DOMAIN_CUTOVER.md) for release evidence and rollback.

## Current scope and status — supersedes historical preparation notes

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

OAuth is External / In production; the bilingual Google Privacy release is recorded live and final Branding submission is under review. Homepage ownership review/Publish branding remain with Google; no new Google check occurred here. [Current evidence and pending work](DEPLOYMENT_STATUS.md). Earlier preparation/status statements below are historical and must not override this section.


## Owner verification update — 18 December 2026

**Complete — manually verified by the owner:** live booking/Turnstile; both doctor profiles, photos, experience and specialization; privacy identity/contact, retention duration and under-18 policy; backup/recovery including off-device backup and recovery-key restoration; Android/PWA installation, offline behavior and completed device checks including Android push; and current Cloudflare usage/billing. Codex has not independently repeated these checks for this documentation update. No application, live data, cloud setting, booking/indexing configuration or deployment change was made. See [current status](DEPLOYMENT_STATUS.md) for evidence boundaries and remaining Google indexing/OAuth items. Setup/migration instructions below are reference procedures, not tasks to repeat completed work.


Public origin: `https://intimayucare.com`.
Source: `Niket-Malik/IntimaCare`. The Pages project is connected to GitHub.
Automatic deployments are disabled. The approved production gateway is live.
See [current deployment status](DEPLOYMENT_STATUS.md) for verified releases, owner test confirmations and remaining work.

## Initial inventory and subsequent setup, 18 December 2026

Read-only Wrangler listings returned no Pages projects and no D1 databases.
Deployment lookups for `intimacare` and `intimacare-backend` both returned
Worker not found. This inventory applies to the authenticated account only.
Cloudflare subsequently accepted the exact hostname `intimacare-clinic.pages.dev`.
The initial inspection made no changes. After separate approval, an empty
production D1 database named `intimacare` was created in APAC. Its ID is now
configured in `wrangler.backend.jsonc`. All six migrations were subsequently
applied with approval. The private backend was subsequently deployed without
public routes, and approved records were imported.

The approved production configuration now has `GATEWAY_ENABLED=yes`,
`BOOKING_ENABLED=yes` and `INDEX_PUBLIC=yes`. The indexing release published
the Google verification tag; Search Console ownership was subsequently verified.
Public pages allow indexing and private routes retain noindex/no-store.
Doctor password/TOTP, first/returning Google login and Android/Windows push
delivery/navigation were confirmed by the owner. The installed Android patient
notification fix was deployed and confirmed working. Booking/Turnstile checks
were reported complete previously. These tests do not establish the current
Google OAuth publication. The 19 December 2026 read-only [audience review](OAUTH_AUDIENCE_REVIEW.md) found the matched production-configured client External / Testing; Branding links are now saved and publication awaits separate approval. Only the three approved Branding URLs changed; no Publish or review submission occurred.

## Categorized-services / local-notice release

The owner authorized pushing/deploying these source changes and updated operational documentation. Build and deploy the existing backend with `npx wrangler deploy --config wrangler.backend.jsonc --keep-vars`, preserving runtime secrets and the D1 binding. Build the Pages artifact with the exact approved commit guard, then upload it to the existing Pages project with matching commit metadata. Automatic deployments remain disabled. There is no SQL migration or production content write in this release. Keep booking/indexing enabled as previously approved and `LOCAL_DEV` unset. Live checks should verify tabs, preserved Men content, public/private indexing directives and sitemap without submitting bookings. See [services](SERVICE_CATEGORIES.md) and [local mode](LOCAL_DEVELOPMENT.md).

## Request flow

The Pages advanced-mode gateway calls the existing Hono Worker through a private
`BACKEND` service binding. The Worker retains server rendering, API routes,
authentication, appointments, public content, static assets and D1 access.
Every path passes through the gateway. No public backend URL is fetched, and
there is no cross-origin API or browser credential forwarding scheme.

The gateway preserves the incoming URL, method, body, Origin and cookies, and
the backend's response status, redirects, Set-Cookie and security headers.
Private responses remain no-store/noindex. The service worker always revalidates.
Preview origins are rejected without redirecting OAuth callback queries to the
production origin. Backend failures produce generic, uncached bilingual errors.

## Files and boundaries

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Existing local/direct Worker development configuration, unchanged. |
| `wrangler.backend.jsonc` | Production backend; public routes, workers.dev and preview URLs are disabled. All asset requests pass through the Worker. |
| `pages/wrangler.jsonc` | Pages gateway configuration and private backend binding. Preview deployments have no backend binding. |
| `pages/gateway.ts` | Small forwarding handler with origin checks and safe caching. |
| `scripts/build-pages.mjs` | Builds only the gateway and `_routes.json` into ignored `pages/dist`. |
| `scripts/approved-pages-build.mjs` | Blocks a Pages build unless its exact commit SHA has operator approval. |

`GATEWAY_ONLY=yes` makes the backend reject requests whose actual request URL
origin differs from PUBLIC_ORIGIN. Forwarded-host headers do not bypass this.
This is defense in depth: the deployed backend must also have no public route,
custom domain, workers.dev URL or preview URL. Verify those settings on Cloudflare
after any approved deployment. Local tests cannot prove live edge routing.

`GATEWAY_ENABLED=no` closes the Pages gateway. The approved production configuration
sets it to `yes`. Public booking and indexing were enabled with owner approval.
New releases and setting changes still require authorization. Existing local
behavior is unchanged when these deployment-only controls are absent.

The gateway build and automated tests do not copy or modify local records,
`.dev.vars`, credentials or encryption keys.

## Local checks

From the repository root:

```powershell
npm run typecheck
npm test
npm run build
npm run test:gateway
npm run test:e2e
npx wrangler deploy --dry-run --config wrangler.backend.jsonc --outdir .wrangler/backend-dry-run
```

The full Playwright suite runs through two local Workers connected by a service
binding and uses an isolated D1 fixture. The production-origin test uses the
built Pages artifact, HTTPS URL semantics and production authentication settings.
Google, Turnstile and push transport are test-only fixtures; no real patient data
or production credentials are used. It checks secure session cookies, doctor
password/TOTP enrollment, Google first/returning sign-in, guest and patient
requests, encrypted booking/decision alerts, SSR metadata, sitemap, PWA assets,
origin checks, preview rejection and the exact-commit approval build guard.

The gateway integration test starts an isolated local simulator and stops it
automatically. The Playwright suite also runs a local gateway with its own test
database. Neither requires changes to Google OAuth settings. For an interactive
view of the existing site, use the normal `npm start` development command and
its displayed URL; that command runs the existing Worker directly.

## GitHub-connected Pages settings

The existing project uses Git integration. Its source is
`Niket-Malik/IntimaCare` through the Cloudflare GitHub app.

| Setting | Configured value at last release review |
| --- | --- |
| Project | `intimacare-clinic` |
| Repository root directory | `pages` |
| Framework preset | None |
| Build command | `cd .. && npm ci && npm run build:pages:approved` |
| Output directory, relative to root directory | `dist` |
| Node.js | 24 |
| Production branch | `main` |
| Automatic production deployments | Disabled |
| Preview deployment branches | None initially |
| Functions allowance exhaustion | Fail closed |

The `pages` root directory lets Cloudflare discover its Pages-specific Wrangler
configuration without replacing the existing root Worker configuration. The
backend's frontend build remains `npm run build` and is deployed independently,
only after approval. The Pages build never deploys or migrates the backend.

For each approved release, an operator sets the non-secret Pages build variable
`INTIMACARE_APPROVED_SHA` to the exact approved 40-character Git commit and retries
that commit's build manually. It must equal Cloudflare's `CF_PAGES_COMMIT_SHA`.
A normal push with a new commit cannot pass the build guard. Keep automatic
production deployments disabled as well. Initial project creation can start a
build, so obtain approval before creating the project; an unapproved build must
remain blocked. No deployment workflow or Cloudflare API token is added to GitHub.

The review release was manually uploaded with Wrangler from the approved
commit. Direct uploads bypass the build guard, so operators must run the guarded
build with the approved commit SHA before uploading and obtain release approval
first. Future pushes do not automatically deploy.

Keep all runtime OAuth, TOTP, password pepper, bootstrap, Turnstile and VAPID
secrets on the backend Worker in Cloudflare. The Pages gateway needs only its
non-secret origin/enable configuration and service binding. Never bulk-upload
local `.dev.vars` or place credentials in the frontend build.

## Domain-dependent configuration

- Set PUBLIC_ORIGIN to the exact Pages origin in both configurations.
- Production Google redirect: `https://intimayucare.com/api/auth/google/callback`.
  Authorized JavaScript origin: `https://intimayucare.com`.
  The existing PKCE, state, nonce and token-verification code is retained.
- Configure Turnstile for hostname `intimayucare.com` and use production keys.
- Canonical links, structured data and sitemap URLs derive from PUBLIC_ORIGIN.
  Private routes remain excluded from the sitemap and send noindex.
- PWA scope, icon URLs, notification-click URLs and frontend API paths are relative,
  so they remain on the Pages origin. Devices must subscribe again on a new origin.
  Keep existing VAPID keys unless separately approving rotation.
- Retain the completed owner confirmations for login/TOTP, Google login and push.
  Retest after relevant changes only when justified. OAuth consent publishing,
  iOS installation and unconfirmed physical-device cases remain separate checks.

A future purchased custom domain does not require an application rewrite. Attach
it to Pages, update both PUBLIC_ORIGIN values and Google/Turnstile configuration,
then verify sessions, SEO and push on the new origin. Plan redirects separately;
the gateway deliberately rejects unconfigured origins rather than forwarding
authentication query strings to another domain. Purchasing or attaching a paid
domain is outside this preparation.

## Free-tier cost and performance

Expected platform cost is $0 within free allowances; recorded work activated no paid product.
This estimate is not a verified current bill or account-wide usage measurement.
Pages Functions and Workers share the Workers Free allowance of 100,000 requests
per day. Every gateway path invokes a Function, including assets; do not assume
unlimited static requests for this forwarding design. Service bindings are used
instead of a public network proxy. D1's free allowance is 5 million rows read/day,
100,000 rows written/day and 5 GB total storage. The Free CPU allowance is 10 ms
per invocation. Limits are account-wide where specified, so include other apps.

The production-origin test reports warm local SSR median and p95 wall time over
20 samples. This includes simulator and D1 overhead and is not production CPU
usage, real network latency or a traffic-capacity guarantee. Profile SSR, password
verification and multi-device push fan-out under real free-tier limits during an
approved restricted deployment. The backend dry-run bundle size is recorded in
local command output. Usage dashboards, latency measurements, quota behavior and
fail-closed settings require live verification after deployment approval.

[Pages service bindings](https://developers.cloudflare.com/pages/functions/bindings/)
· [Pages configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
· [Pages branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)
· [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
· [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
· [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)

Latest approved Terms/Google update (19 December 2026): bilingual Terms were deployed from `2ffa66a` and checked live; existing Privacy Policy and D1 records are unchanged. Only the three approved Branding URLs were saved/reopened. Audience remains External / Testing; Publish app is enabled, and publication/review/scopes still require separate approval. See [current evidence](OAUTH_AUDIENCE_REVIEW.md).

## Full local release approved — 19 December 2026

The owner subsequently authorized committing/pushing/deploying all current local changes. This supersedes the earlier instruction to leave lifecycle preparation local, for this release only. Included: bilingual homepage search descriptions, existing PNG favicon declarations, homepage-only hours data-nosnippet, explicit doctor completion timestamps, exception holds and read-only retention preview, additive migration 0007, inspection-only backup reporting and updated documentation. No scheduled cleanup/backup rotation is enabled and no existing records/backups are purged or dates backfilled. The example's 30-day report target is historical preparation, not a public fixed-expiry promise. Existing approved Privacy/Terms from origin/main are preserved.

Production migration 0007 must precede the new API. Release validation, remote migration and live deployment results will be recorded after execution; this approval note is not proof they succeeded. Only the public /en and /hi homepage recrawl requests are authorized; do not resubmit the sitemap or request all 14 URLs. Stop further requests if Google quota blocks a request.
