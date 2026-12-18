# Cloudflare Pages gateway preparation

Planned public origin: `https://intimacare-clinic.pages.dev`.
Source: `Niket-Malik/IntimaCare`. The Pages project is connected to GitHub.
Automatic deployments are disabled. The approved review gateway is live.

## Account inventory, 18 December 2026

Read-only Wrangler listings returned no Pages projects and no D1 databases.
Deployment lookups for `intimacare` and `intimacare-backend` both returned
Worker not found. This inventory applies to the authenticated account only.
Cloudflare subsequently accepted the exact hostname `intimacare-clinic.pages.dev`.
The initial inspection made no changes. After separate approval, an empty
production D1 database named `intimacare` was created in APAC. Its ID is now
configured in `wrangler.backend.jsonc`. All six migrations were subsequently
applied with approval. The private backend was subsequently deployed without
public routes, and approved records were imported.

See the [secure migration status](SECURE_DATA_MIGRATION.md) for verification
and remaining launch requirements. Google OAuth and Turnstile are configured
as Worker secrets. Google consent is in testing mode. The Pages project is
connected with production auto-deploy off, previews disabled and fail-open
disabled. An approved manual review deployment is live with
`GATEWAY_ENABLED=yes` and `INDEX_PUBLIC=no`. The owner subsequently approved
enabling public booking for manual testing with `BOOKING_ENABLED=yes`.
Review the support email and consent publishing status before public launch.

Live checks verified English and Hindi rendering on desktop and mobile,
noindex headers on HTML, Google authorization initiation, booking rejection,
unauthorized doctor API rejection and preview-origin rejection. Completing
Google consent, doctor password/TOTP sign-in and physical-device push delivery
still require a live operator test. No real bookings were submitted.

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
| `wrangler.backend.jsonc` | Separate planned production backend; public routes, workers.dev and preview URLs are disabled. All asset requests pass through the Worker. |
| `pages/wrangler.jsonc` | Pages gateway configuration and private backend binding. Preview deployments have no backend binding. |
| `pages/gateway.ts` | Small forwarding handler with origin checks and safe caching. |
| `scripts/build-pages.mjs` | Builds only the gateway and `_routes.json` into ignored `pages/dist`. |
| `scripts/approved-pages-build.mjs` | Blocks a Pages build unless its exact commit SHA has operator approval. |

`GATEWAY_ONLY=yes` makes the backend reject requests whose actual request URL
origin differs from PUBLIC_ORIGIN. Forwarded-host headers do not bypass this.
This is defense in depth: the deployed backend must also have no public route,
custom domain, workers.dev URL or preview URL. Verify those settings on Cloudflare
after any approved deployment. Local tests cannot prove live edge routing.

`GATEWAY_ENABLED=no` closes the Pages gateway. The approved review configuration
sets it to `yes`. The owner approved `BOOKING_ENABLED=yes` for manual testing,
while `INDEX_PUBLIC=no` remains in effect. Enabling indexing requires explicit
approval. Existing local behavior
is unchanged when these deployment-only controls are absent.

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

| Setting | Planned value |
| --- | --- |
| Project | `intimacare-clinic` (availability is not a reservation) |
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
- Production Google redirect: `https://intimacare-clinic.pages.dev/api/auth/google/callback`.
  Authorized JavaScript origin: `https://intimacare-clinic.pages.dev`.
  The existing PKCE, state, nonce and token-verification code is retained.
- Configure Turnstile for hostname `intimacare-clinic.pages.dev` and use production keys.
- Canonical links, structured data and sitemap URLs derive from PUBLIC_ORIGIN.
  Private routes remain excluded from the sitemap and send noindex.
- PWA scope, icon URLs, notification-click URLs and frontend API paths are relative,
  so they remain on the Pages origin. Devices must subscribe again on a new origin.
  Keep existing VAPID keys unless separately approving rotation.
- Test live Google consent, doctor login/TOTP, real Turnstile, physical-device push
  and closed-tab notification clicks after a separately approved restricted deploy.

A future purchased custom domain does not require an application rewrite. Attach
it to Pages, update both PUBLIC_ORIGIN values and Google/Turnstile configuration,
then verify sessions, SEO and push on the new origin. Plan redirects separately;
the gateway deliberately rejects unconfigured origins rather than forwarding
authentication query strings to another domain. Purchasing or attaching a paid
domain is outside this preparation.

## Free-tier cost and performance

Expected platform cost is $0 within free allowances; no paid product is enabled.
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
