# Cloudflare deployment guide

Production currently uses the [custom-domain Pages gateway](CUSTOM_DOMAIN_CUTOVER.md) at `https://intimayucare.com`. The Worker and D1 resources are unchanged.

## Current scope and status — supersedes historical preparation notes

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

OAuth is External / In production; the bilingual Google Privacy release is recorded live and final Branding submission is under review. Homepage ownership review/Publish branding remain with Google; no new Google check occurred here. [Current evidence and pending work](DEPLOYMENT_STATUS.md). Earlier preparation/status statements below are historical and must not override this section.


## Current release procedure

The active site uses the existing [Pages gateway/private Worker](PAGES_GATEWAY.md). The owner authorized the service Add-button/bilingual-validation and signed-in confirmation release, including updated documentation. The earlier categorized-services and local-only Demo notice behavior is preserved. Run checks, commit/push only reviewed safe source, deploy `wrangler.backend.jsonc` with existing variables/secrets retained, and publish the guarded Pages artifact for that exact commit. No new resource, paid plan, database import, SQL migration, credential rotation or booking/indexing change is needed. Keep `LOCAL_DEV` unset in production. See [service storage compatibility](SERVICE_CATEGORIES.md) and [development notice scope](LOCAL_DEVELOPMENT.md).

## Owner verification update — 18 December 2026

**Complete — manually verified by the owner:** live booking/Turnstile; both doctor profiles, photos, experience and specialization; privacy identity/contact, retention duration and under-18 policy; backup/recovery including off-device backup and recovery-key restoration; Android/PWA installation, offline behavior and completed device checks including Android push; and current Cloudflare usage/billing. Codex has not independently repeated these checks for this documentation update. No application, live data, cloud setting, booking/indexing configuration or deployment change was made. See [current status](DEPLOYMENT_STATUS.md) for evidence boundaries and remaining Google indexing/OAuth items. Setup/migration instructions below are reference procedures, not tasks to repeat completed work.


For the approved `intimayucare.com` architecture, use the separate
[Pages gateway plan](PAGES_GATEWAY.md). The Workers-only instructions below are
an alternative; do not apply them to the Pages production backend. The Pages
plan keeps that backend private and has separate production configuration.

The Pages/Workers/D1 production deployment is already live. See [current deployment status](DEPLOYMENT_STATUS.md) for completed releases, manual confirmations and outstanding checks. The Workers-only provisioning steps below are an alternative initial setup, not steps to repeat against this site's production resources.

## Create a test deployment

1. Create a Cloudflare account on the Free plan and confirm that you can use a Workers subdomain. Create a private GitHub repository for this project if you want a remote. Push reviewed source files and preserve the ignore rules.
2. From the project root, run `npm ci`, `npx wrangler login`, and `npx wrangler d1 create intimacare`. Copy the returned D1 UUID into `wrangler.jsonc`, replacing the all-zero local placeholder.
3. Run `npx wrangler d1 migrations apply DB --remote`. Inspect the Wrangler account and database before applying migrations.
4. In Cloudflare, register a Turnstile widget allowed on the intended Workers hostname. Put the site key in a Worker variable named `TURNSTILE_SITE_KEY`. Put its secret in `TURNSTILE_SECRET` using `npx wrangler secret put TURNSTILE_SECRET`. The Worker checks both the token and returned hostname. [Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
5. Generate independent 32-byte hex secrets for `PASSWORD_PEPPER`, `TOTP_KEY`, and the temporary `BOOTSTRAP_KEY`. Use `npx wrangler secret put NAME` for each. Store the first two in the clinic’s separate recovery vault. Deploy using `npm run deploy`. Wrangler may create the first Worker version when secrets are added. For a first deploy, keep the URL unshared until configuration is complete.
6. Set `PUBLIC_ORIGIN` to the exact deployed HTTPS origin with no trailing slash in the Worker’s variables. The expected host is `intimacare.<account-subdomain>.workers.dev`. Set the matching Turnstile hostname. Persist non-secret variables in Wrangler or explicitly preserve Dashboard variables on redeploy. Keep `LOCAL_DEV` unset in Cloudflare. Configure the production [Google OAuth client and Worker secrets](GOOGLE_SIGN_IN.md).
7. Open `/en/setup` on the deployed origin. Enter the bootstrap key and the doctor’s details, complete TOTP and save the one-time codes. Wait for a fresh time window to sign in at `/en/doctor-login` or `/hi/doctor-login`. Setup closes once the account exists. Remove the bootstrap secret with `npx wrangler secret delete BOOTSTRAP_KEY`.
8. Verify SSR HTML, English and Hindi navigation, authentication, Turnstile, one guest and one patient booking with dummy data, decision and cancellation, and the encrypted backup restore procedure. Test at least one real phone and a Windows browser. Review Cloudflare CPU and D1 metrics. Only load real patient data after launch review.
9. For Web Push, run `node scripts/vapid.mjs` in a private terminal. Configure `VAPID_PUBLIC`, `VAPID_PRIVATE` and `VAPID_SUBJECT` using Wrangler secrets and apply migration 0005. Follow the exact commands and device checks in [Push notifications](PUSH_NOTIFICATIONS.md). Keep the key pair stable. Appointment history remains the fallback when delivery is unavailable.
10. Set `INDEX_PUBLIC=yes` after verified clinic content is published, then configure [Google Search Console](SEO_SETUP_GUIDE.md) after verifying content. Establish [encrypted backups](BACKUP_AND_RESTORE.md) with regular restore drills. For updates, run checks, back up the remote database, apply new migrations, build and run `npm run deploy` again.

## Free-plan limits and cost

Cloudflare lists 100,000 Worker requests per day and 10 ms CPU per Free invocation. The Free static asset allowance is 20,000 files and 25 MiB per asset. D1 lists 5 million rows read per day, 100,000 rows written per day and 5 GB total storage. Daily D1 write or read exhaustion causes new queries to fail until reset. The Worker sends a generic temporary-error response for database failures and can render default public content with indexing disabled during a D1 outage. Cloudflare may return its own limit error before the Worker runs. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [D1 daily limit behavior](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/)

Expected platform cost is **$0 per month** within applicable Free allowances. This is a planning estimate; actual billing, account-wide usage and production CPU consumption have not been freshly verified. The current approved site uses a Pages gateway, private Worker and production D1; the alternative workers.dev setup described above is not its active architecture. Recorded work activated no paid services.

## Google audience status — 19 December 2026

Read-only Console inspection found the matched production-configured client External / Testing; Branding links are now saved and publication awaits separate approval. Current origin/callback match the site and must be preserved. Direct equality to the non-exported live Worker client binding was not independently established. The Terms deployment and three Branding URL saves were subsequently owner-approved and completed; no login retest or review submission occurred. See [OAuth audience evidence and proposed corrections](OAUTH_AUDIENCE_REVIEW.md).

Latest approved Terms/Google update (19 December 2026): bilingual Terms were deployed from `2ffa66a` and checked live; existing Privacy Policy and D1 records are unchanged. Only the three approved Branding URLs were saved/reopened. Audience remains External / Testing; Publish app is enabled, and publication/review/scopes still require separate approval. See [current evidence](OAUTH_AUDIENCE_REVIEW.md).
