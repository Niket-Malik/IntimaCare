# IntimaYucare deployment status and remaining work

**Latest production release (28 December 2026):** application `95fa302`, Pages `c0e82474-5fa4-4394-bea3-cb5339723ef0`, Worker `03da34a7-c74d-47a7-bbb3-6854c6e73daf`. See [production polish](PRODUCTION_POLISH.md) for current validation, Google branding review, repository rename and rollback receipt. The Phase 2 baseline below is historical.

## Phase 2 release baseline (28 December 2026)

Production origin: `https://intimayucare.com`. The owner approved the Phase 2 release of source `9c61a491394da3b03c7dbd2ddb5c1eb6610e821c` and documentation updates. **Release deployed and public smoke verification passed.** Application release commit `4283249e86277bc21214e42d913b44b36e73005c`, Pages production deployment `3d456e2a-5e95-40e1-89ef-1754295ca238`, Worker active version `086460dd-6212-476e-b48c-9deb65a43011` (100%). See [Phase 2 release](PHASE_2_REDESIGN.md) for commit/deployment references and the [release and recovery procedure](DEPLOYMENT_GUIDE.md).

| Item | Evidence and state |
| --- | --- |
| Phase 1 checkpoint | Tag `phase-1-intimayucare-domain-migration-complete` at `698cf92`, previous Pages and Worker versions available at release preflight. |
| D1 | Existing `intimacare` binding/UUID confirmed. Seven migration entries `0001`–`0007` already applied. No Phase 2 schema change required. |
| Cloudflare | Existing project and Worker, custom domain and free-tier setup preserved. Production Pages branch `main`; Worker version active at 100%, runtime vars and binding names/types match prior version. |
| Smoke verification | 14 public SSR pages 200; new brand and assets, English desktop/Hindi mobile rendered, protected portals redirect to login, private noindex, HTTPS and 14-URL sitemap verified. Actual signed-in tests remain deferred. |
| Source checks | Phase 2 typecheck, 35 unit tests, 62 browser cases, 120 responsive route/viewport checks, production build, gateway integration and GitHub CI run 29 passed before this documentation release. |
| Google OAuth | External / In production at last observation. New-domain callback and Branding URLs were saved during Phase 1; review remained in progress. Consent logo/name review after redesign not re-inspected or changed. |
| Search Console | Domain property `intimayucare.com` verified by DNS TXT; sitemap processed successfully with 14 discovered public URLs on 27 Dec. Owner confirmed `/en` indexed; remaining actual index records unverified. No resubmission or indexing request in Phase 2 release. |
| Recovery | Earlier isolated restore passed and owner confirmed off-device/key recovery. Candidate archive presence and D1 Time Travel bookmark availability rechecked, no new restoration or backup rotation. See [backup guide](BACKUP_AND_RESTORE.md). |
| Deferred owner checks | Patient Google login, doctor password/TOTP, Android/iPhone installed-PWA notifications, both doctor photographs. All four are pending after redesign; no live login, subscription or data modification performed in this release. |

Final SEO/Google review follow-up is separate. A prior success on the former host is historical rather than fresh redesigned-site assurance. Billing was previously owner-confirmed; current account-wide billing is not re-audited. Backup automation and additional retention-cleanup implementation remain out of scope; approved policy commitments and the existing non-destructive preview are retained.

## Historical records (19 and 27 December 2026)

The following dated records preserve evidence of earlier release stages, including the former hostname and earlier Google review. Their pending statements, URLs and procedures describe those stages only. Use the current sections and linked guides above for all new work.


Phase 2 branch: [approved redesign and release notes](PHASE_2_REDESIGN.md). The records below describe earlier production observations; the Phase 2 code still requires production release approval. Existing OAuth branding verification remains a separate Google process.

## Custom-domain cutover — 27 December 2026

The sole production website is [intimayucare.com](https://intimayucare.com/en). See [cutover evidence and rollback](CUSTOM_DOMAIN_CUTOVER.md). The former Pages hostname returns HTTP 421 with `noindex, nofollow`. The historical records below describe the previous origin. Google Branding URLs and the authorized domain were changed to the new domain; Google confirmed the review remains in progress after updating the existing request. OAuth and Turnstile hostname allowlists now contain the new domain only. New-origin authenticated/device verification and Search Console ownership/indexing remain pending.

Updated 19 December 2026 from existing local Git objects and previously recorded Console/live/test evidence. This is a documentation-only reconciliation: no new test/build, Google/Cloudflare/live inspection, indexing request, booking, data change, Git commit/push or deployment was performed. Earlier checks are historical evidence, not fresh retests.

## Fresh Search Console follow-up — 19 December 2026

The documentation-only boundary above describes the preceding reconciliation. This follow-up includes fresh public HTTP/XML and Search Console UI checks; no unit/build rerun, code/config/data change, deployment, commit or push.

Fresh Search Console follow-up (19 December 2026): valid robots/sitemap HTTP 200/XML, all 14 self-canonicals and private noindex checks passed. Google sitemap live fetch Successful; one resubmission accepted, but processing still Couldn't fetch / 0 discovered. Individual URL Inspection confirmed **1 indexed (/en), 13 not indexed (URL is unknown to Google)**. Aggregate Page indexing report remains processing. One /hi request hit daily quota; further requests stopped. No concrete code/config defect established and no deployment performed. See [dated evidence](SEARCH_CONSOLE_STATUS.md).

## Latest recorded Google status

- Audience: **External / In production**.
- Branding Homepage, Privacy and Terms URLs are saved; existing approved IntimaCare icon is saved.
- Only the existing basic identity scopes are declared: `openid`, email and profile (Console shows the equivalent userinfo.email/userinfo.profile names). Sensitive/restricted lists were empty. Runtime scopes and OAuth credentials were unchanged.
- Branding verification was successfully submitted after the owner personally completed the required questionnaire. Google confirmed **Your branding is currently under review** and that Trust and Safety received the form.
- Homepage ownership requirements are under review. The automated ownership finding was appealed with previously verified same-account project Owner and Search Console verified-owner evidence. No IAM or Search Console access was added.
- **Publish branding is not enabled in the latest recorded observation.** Review acceptance is not branding approval/publication.
- Google’s panel estimated a first email within 3–5 days and a review that could take up to 4–6 weeks. These estimates are not guarantees, deadlines or a newly checked current ETA. The panel said the last approved consent screen remains in use.

Saved URLs: [Homepage](https://intimacare-clinic.pages.dev/en), [Privacy](https://intimacare-clinic.pages.dev/en/privacy), [Terms](https://intimacare-clinic.pages.dev/en/privacy#policy-1).

## Owner scope decision

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

## Completed — recorded evidence

| Item | Status | Evidence |
| --- | --- | --- |
| Doctor password/TOTP and first/returning Google sign-in | Complete — user-verified | Owner’s prior successful production confirmations; not independently repeated. |
| Booking/Turnstile and clinic content/both profiles/photos | Complete — user-verified | Owner’s explicit confirmations. No new booking/content change. |
| Android/doctor-device push delivery and correct links | Complete — user-verified | Owner confirmations, including installed patient PWA notification fix. |
| Privacy decisions, recovery drill, Android/PWA/offline and billing check | Complete — user-verified within stated scope | Prior owner confirmations; no new independent certification, restore or billing query. |
| Latest header/toast/services/editor/confirmation UI releases | Complete — recorded release evidence | Earlier release reports and isolated regression checks; not retested now. |
| Terms and bilingual Google Privacy release | Complete — recorded deployed/live evidence | Commit mapping and release checks below. |
| OAuth audience / saved Branding settings / review submission | Complete for configuration and submission | Production audience, existing logo/URLs/basic scopes and accepted manual-review form recorded. Approval/publication still pending. |
| Production D1 migration/content preservation | Complete for prior deployment checks; current state not re-inspected | Six production migrations recorded previously; `cc9acfd` made no schema migration and before/after record hashes matched. Local `0007` is not a production migration. |
| GitHub main upload | Complete — last recorded push | Successful earlier push of `644dd3f` to `Niket-Malik/IntimaCare`; local cached origin/main also resolves there. Repository was previously public; current visibility not freshly checked. |


## Confirmed commit-to-change mapping

| Commit | Confirmed change | Recorded rollout/evidence |
| --- | --- | --- |
| `2ffa66a` | Approved bilingual Terms source, rendering/read-only compatibility, tests and initial OAuth-review docs. | Recorded Terms production rollout: Worker `8ed341a1-dd05-43f9-b2ea-07a70bc8c69b`, Pages `1469654d-7a86-4294-be39-650872a800ec`. |
| `cc9acfd` | Approved bilingual Google Sign-In Privacy disclosure, append-only reader, Contact links, tests and release docs. | Recorded live application release: Worker `a0bbbd25-4dc3-49b1-9c81-b3dfc5cfd5f1`, Pages `ac7ba569-9622-4f90-a87b-4e7763b9335f`. |
| `8f99021` | Documentation only: live Privacy verification, saved logo/scopes and automated ownership finding; manual submission was then paused at the questionnaire. | Historical intermediate state; superseded by the completed submission below. No application-code change. |
| `644dd3f` | Documentation only: owner completed acknowledgements, final manual-review form submitted, Google confirmed receipt/under review. | Latest recorded submitted-review state; not approved/published branding. No application deployment for this docs commit. |

Mapping was checked against each local Git commit’s subject and changed-file list, plus existing release reports. The source commit is not a deployment proof by itself.

## Recorded verification boundaries

The bilingual Privacy release was previously deployed and live-verified at 360/1366 px in English/Hindi: HTTP 200, full approved disclosure, existing policy text and Terms preserved, correct Contact links, no horizontal overflow. The consent version and other legal sections were unchanged. Public home pages remained indexable; doctor-login routes retained noindex.

Recorded release checks for `cc9acfd`: typecheck, **28 unit tests, 56 Chromium browser cases**, production build and gateway integration passed. GitHub Verify run **17** for that source commit was previously observed successful. An earlier four-case Terms selector failure was corrected before the final full passing run. Recorded Terms checks for `2ffa66a`: 26 unit/52 browser tests plus typecheck/build/gateway; GitHub run 15 succeeded. None of these commands was rerun for this documentation update.

Recorded production before/after hashes matched for users, appointments, content, migrations, recovery and push subscriptions. Bindings/ten secret names were retained, automatic Pages deployment remained disabled, booking/indexing remained enabled and local mode remained unset. These are recorded release observations, not fresh account inspection or proof of all database operations today. No new patient login, booking, push or device test was performed.

## Pending, deferred and unverified work

| Item | Status | Evidence | Next step |
| --- | --- | --- | --- |
| Google Branding decision / homepage ownership review | Pending — Google external review | Receipt and under-review state recorded in `644dd3f`. | Monitor configured contact email/Console; respond only with verified facts. Do not duplicate/cancel review. |
| Publish branding | Pending — dependent on Google | Not enabled in last recorded check. | Publish only when Google enables it after review, within the existing authorized scope. New documents/identity statements/access grants require owner input. |
| Sitemap processing | In progress — unresolved | Fresh Google live fetch Successful; one resubmission accepted; processing still Couldn't fetch / 0 discovered. No specific cause exposed. | Recheck Google processing; no speculative deployment. [Evidence](SEARCH_CONSOLE_STATUS.md). |
| Actual indexing / Search Console performance | Partially complete; further requests quota-blocked | All 14 inspected: 1 indexed (/en), 13 unknown/not indexed. Aggregate report processing. /hi request hit daily quota. | Retry important eligible public pages after reset; preserve private noindex. |
| Local checkout reconciliation | Deferred housekeeping | Main workspace is based on `b92b3cb` with preserved uncommitted retention work; isolated `codex/oauth-branding-privacy` checkout is at `644dd3f` before this docs edit. | Reconcile separately without losing local work; no checkout/reset/merge performed here. |
| This documentation update | Local only; not committed/pushed | Markdown edits in both existing worktrees. | Review; commit/push only with separate authorization. No deployment needed for docs alone. |
| Backup automation / additional retention cleanup | Not required / out of scope | Latest explicit owner decision. | No action and no blocker. Preserve existing backups/records and approved public policy. |
| CPU optimization / optional security hardening | Deferred / optional review | Prior docs track idle/revoke-all and password-work-factor review; no independent current assessment. | Separate scoped defensive review if requested; do not treat this as a newly established failure. |
| Custom domain / optional Business Profile | Deferred / optional; external current state unverified | Owner last reported no purchased/connected custom domain; no confirmed Business Profile verification. | After purchase: plan DNS/Cloudflare binding, public origin, callback, authorized domain, canonical/sitemap/PWA/Turnstile and Google ownership updates. Do not purchase/connect now. |
| Fresh billing, live platform state and unreported device scenarios | Unverified now | Earlier owner confirmations and release observations exist; no fresh external audit in this update. | Routine monitoring or separately scoped checks; do not reopen completed owner tests merely to refresh evidence. |


The single most useful next step is monitoring Google’s existing review. There is no current backup-rotation or additional-retention implementation prerequisite. No overall completion percentage is asserted because Google approval/indexing and fresh external state are not established.

## Full local release approved — 19 December 2026

The owner subsequently authorized committing/pushing/deploying all current local changes. This supersedes the earlier instruction to leave lifecycle preparation local, for this release only. Included: bilingual homepage search descriptions, existing PNG favicon declarations, homepage-only hours data-nosnippet, explicit doctor completion timestamps, exception holds and read-only retention preview, additive migration 0007, inspection-only backup reporting and updated documentation. No scheduled cleanup/backup rotation is enabled and no existing records/backups are purged or dates backfilled. The example's 30-day report target is historical preparation, not a public fixed-expiry promise. Existing approved Privacy/Terms from origin/main are preserved.

Production migration 0007 must precede the new API. Release validation, remote migration and live deployment results will be recorded after execution; this approval note is not proof they succeeded. Only the public /en and /hi homepage recrawl requests are authorized; do not resubmit the sitemap or request all 14 URLs. Stop further requests if Google quota blocks a request.

## Latest full production release

Source c89f5b6 pushed and deployed successfully on 19 December 2026, including the approved search appearance fixes and additive lifecycle/retention-preview work. Seven D1 migrations recorded; no existing-record purge/backfill or backup rotation. EN/HI live descriptions, icons, visible hours, Privacy/Terms, unchanged clinic fingerprints and private noindex passed. Recrawl remains a separate quota-limited action. [Full receipt and exact test evidence](FULL_RELEASE_2026-12-19.md). This supersedes earlier local-only status for the included files; historical Google review/indexing results retain their observation boundaries.
