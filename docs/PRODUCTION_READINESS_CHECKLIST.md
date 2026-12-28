# Readiness checklist — latest recorded status

Phase 2 branch: [approved redesign and release notes](PHASE_2_REDESIGN.md). The records below describe earlier production observations; the Phase 2 code still requires production release approval. Existing OAuth branding verification remains a separate Google process.

## Custom-domain follow-up

- [x] New apex domain live over HTTPS; old application origin retired; local checks and public browser checks passed.
- [x] Existing OAuth client and Turnstile allowlists migrated; Google Branding request updated and remains under review.
- [ ] Owner verifies patient/doctor login and push on the new origin, including newly installed PWA. Prior checks on the former host remain historical evidence.
- [ ] Verify Search Console ownership and indexing for the new domain; Google Branding review remains pending.

See [cutover evidence](CUSTOM_DOMAIN_CUTOVER.md).

Updated 19 December 2026 from existing local Git objects and previously recorded Console/live/test evidence. This is a documentation-only reconciliation: no new test/build, Google/Cloudflare/live inspection, indexing request, booking, data change, Git commit/push or deployment was performed. Earlier checks are historical evidence, not fresh retests.

## Completed

- [x] OAuth audience External / In production; approved URLs/logo and only existing basic identity scopes saved.
- [x] Bilingual Google Sign-In Privacy disclosure and Terms deployed/live-verified in the recorded releases.
- [x] Owner completed mandatory declarations; final Branding verification form submitted and receipt confirmed.
- [x] Retain completed owner checks for doctor/TOTP, first/returning Google login, booking/Turnstile, clinic content, push, privacy decisions, recovery, Android/PWA/offline and billing. These are user-verified, not new agent retests.
- [x] Record prior typecheck, 28-unit/56-browser, build/gateway and GitHub CI run 17 results for cc9acfd; no rerun in this update.
- [x] Preserve recorded private-page protections and production records; no local 0007 migration deployed in the Privacy release.

## Genuine pending work

- [ ] Receive Google’s Branding/homepage-ownership review decision; current recorded status under review.
- [ ] Publish branding when Google enables it; not currently enabled in the last recorded check.
- [ ] Review any new Google request with the owner before unsupported statements/documents/access grants. This is conditional, not evidence that Google has requested them.
- [ ] Review/authorize committing this documentation-only update separately; no commit/push performed here.

## Deferred / out of scope

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

Fresh Search Console follow-up (19 December 2026): valid robots/sitemap HTTP 200/XML, all 14 self-canonicals and private noindex checks passed. Google sitemap live fetch Successful; one resubmission accepted, but processing still Couldn't fetch / 0 discovered. Individual URL Inspection confirmed **1 indexed (/en), 13 not indexed (URL is unknown to Google)**. Aggregate Page indexing report remains processing. One /hi request hit daily quota; further requests stopped. No concrete code/config defect established and no deployment performed. See [dated evidence](SEARCH_CONSOLE_STATUS.md). CPU optimization, optional hardening, custom-domain purchase/cutover and Business Profile are separate optional work. Preserve uncommitted local retention preparation; it is not a launch/Branding blocker.

## Unverified now

Fresh Cloudflare billing/usage, full current D1 integrity, current GitHub visibility, new Google review outcome, property-wide aggregate Google indexing counts and additional unreported physical-device cases remain unavailable. Earlier owner-confirmed checks remain complete within their scope. Google’s displayed review estimates are not guarantees. See [evidence, commits and pending table](DEPLOYMENT_STATUS.md).

## Evidence boundary for Search Console follow-up

The introduction describes the preceding documentation-only reconciliation. The dated Search Console follow-up linked above includes fresh public HTTP/XML and Google Console UI checks, one authorized sitemap resubmission and one quota-blocked public indexing request. It made no code, production configuration, data, deployment, commit/push or unit/build change.
