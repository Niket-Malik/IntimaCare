# Deployment and remaining work

Updated 19 December 2026 from the owner-approved application release, read-only live checks, earlier backup receipts/Search Console evidence and explicit owner test confirmations. Earlier preparation notes and baseline deployment identifiers are historical.

## Current owner-approved release: service editing and patient confirmation

The owner approved documentation updates, GitHub push and deployment for the category-wise service Add-button correction and signed-in booking confirmation. Add uses independent category limits (12 each, 36 total) and required trimmed English/Hindi titles and summaries; optional details remain supported. Signed-in confirmation does not mention guest private links, links to the existing Appointment History section, and reads device/account notification state to show a settings CTA or confirmed enabled message. Guest private-link flow is unchanged. No new route, SQL migration, booking-record change, subscription mutation, permission prompt or production data rewrite is required.

Local verification recorded typecheck, 24 unit tests, 48 browser tests, production build and gateway integration passing. Earlier application/deployment identifiers below are historical baselines until the approved release is executed and verified against GitHub/Cloudflare. Existing manual confirmations remain user evidence; they were not repeated. This approval does not authorize a production booking or indexing request.

## Owner manual verification update — 18 December 2026

The six items below are **Complete — manually verified by the owner** in the latest instruction. Codex recorded these confirmations without independently testing them, inspecting private recovery material or changing production. These confirmations supersede earlier pending/unverified labels for the same owner-tested scope. Exact policy values, device versions and recovery-key values were not supplied and are not invented here. This is not independent legal certification or proof of every possible device scenario.

| Item | Status | Evidence |
| --- | --- | --- |
| Live appointment booking and Turnstile-protected submission | Complete — owner manually verified | Explicit latest owner confirmation; no booking submitted by Codex for this update. |
| Both doctor profiles, photos, experience and specialization | Complete — owner manually verified | Explicit latest owner confirmation. Earlier automated observations are historical; no new content fetch or edit was performed for this update. Professional credentials and image rights are not independently certified. |
| Privacy identity/contact, retention duration and under-18 policy | Complete — owner manually verified | Explicit latest owner confirmation; no specific policy text or duration copied or inferred. No live privacy text or consent version changed. |
| Backup/recovery, off-device backup and recovery-key restoration | Complete — owner manually verified | Explicit latest owner confirmation of the full requested recovery scope. Separate earlier isolated-restore evidence is preserved below; Codex did not repeat off-device/key restoration. |
| Android/PWA installation, offline behavior and completed device checks, including Android push | Complete — owner manually verified | Explicit latest owner confirmation, plus earlier notification delivery/navigation confirmations. Unspecified browsers, iOS and other unreported scenarios are not claimed as tested. |
| Current Cloudflare usage and billing | Complete — owner manually verified | Explicit latest owner confirmation. Earlier read-only account observations are historical; no new billing query, amount or future cost guarantee is asserted. |

## Released application update — 19 December 2026

The current release includes Men/Women/Couples service tabs shared by homepage and Services, a category-wise bilingual Website Content editor, preservation of existing Men content, eight editable suggested topics and updated Why Choose copy. Existing content JSON is adapted without SQL writes and is persisted on the next authorized editor save; no database schema migration is required. The default Demo notice is suppressed only for `LOCAL_DEV=yes` on localhost/127.0.0.1. Production/custom notices and existing booking/indexing settings remain unchanged.

Application source commit `9313367d314865c71261d9eea1edeee305a3cf1f` was pushed and deployed successfully on 19 December 2026. The first Pages rollout was `c5b6da1d-009c-4e26-9104-e2bdae592837`; backend version `770d5c8e-0586-4c7f-abe3-8ca159dc56bc` serves the new application. A subsequent documentation-only commit can have a newer Git/Pages SHA without changing those application bundles. The `893d645` entries in the pre-release baseline remain historical. Read-only live checks passed for both languages on homepage/Services at 360, 768 and 1366 px, all category cards and default Men selection, matching assets, all 14 indexable public URLs and private-route safeguards. Before/after private record hashes matched for users, appointments, content, migration history and recovery records. Booking/indexing remain enabled, local mode remains unset, existing secret bindings and the D1 binding were retained, and automatic deployments remain disabled. No production booking, indexing request or data migration was performed. See [services](SERVICE_CATEGORIES.md), [local notice behavior](LOCAL_DEVELOPMENT.md) and [testing](TESTING_REPORT.md).

## Completed

| Item | Evidence and scope |
| --- | --- |
| Live website | `https://intimacare-clinic.pages.dev`, GitHub `Niket-Malik/IntimaCare`, application source commit `9313367d314865c71261d9eea1edeee305a3cf1f` deployed and verified live. Local release checks passed type checking, 21 unit tests, build, gateway integration and 35 browser tests. GitHub CI is tracked separately; documentation-only follow-ups may have a newer source SHA. |
| Pages gateway and private backend | First categorized-services Pages rollout `c5b6da1d-009c-4e26-9104-e2bdae592837`; backend version `770d5c8e-0586-4c7f-abe3-8ca159dc56bc`. Existing D1 binding retained; private backend/preview safeguards and disabled automatic production deployments remain in place. For the latest documentation-only gateway deployment SHA, consult Cloudflare. |
| Responsive navigation and status toasts | Released in `4780693`; bilingual resizing, enlarged text, sticky header, dashboard sidebar and patient notification regressions passed. |
| Doctor login and TOTP | Owner confirmed successful live password/TOTP login and dashboard access. Do not request a repeat test merely to refresh this report. |
| Patient Google login | Owner confirmed first-time account creation and returning access to the same account. Do not delete that account or repeat sign-in unnecessarily. This does not prove the OAuth consent screen is published to all users. |
| Production D1 migration and clinic records | Existing clinic import and six migration records verified previously; production records retained through subsequent releases. This update makes no new production queries. |
| Booking and Turnstile | Complete — manually verified by the owner, explicitly reconfirmed in the latest instruction. Codex did not retest or submit a booking during this documentation update. |
| Web Push | Owner confirmed Windows/Android doctor-device delivery and correct notification navigation. After the patient subscription fix was deployed, owner confirmed notification enabling works in the installed Android app. These device checks are complete. |
| Public indexing configuration | `INDEX_PUBLIC=yes`; verification meta tag published through the backend binding. Live checks passed for 14 public URLs with correct canonicals and no public noindex directive. This is eligibility for indexing, not confirmation of Google indexing. |
| Private-page protections | Both languages of doctor login, setup, dashboard, patient account/login, guest access and booking retain noindex/no-store and remain excluded from the public sitemap. Protected routes redirect unauthenticated users; doctor API returned 403. |
| Search Console ownership | Owner verified ownership; subsequent browser inspection successfully accessed the exact property's Overview and reports. |
| Production encrypted backup | Latest verified archive completed at 2026-12-18 16:39 UTC in the private local backup directory. Every exported table's rows and schema matched an isolated local SQLite restore using the production D1 export schema. Integrity, foreign keys, TOTP recovery and appointment conflict protection passed. Temporary plaintext removed; no production writes or new cloud resources. Owner subsequently confirmed a separate-device encrypted copy and now explicitly confirms backup/recovery including off-device backup and recovery-key restoration complete. This latest recovery scope is owner-manual evidence, not a new Codex restore. |

## In progress and pending

| Item | Current evidence | Next step |
| --- | --- | --- |
| Google sitemap processing | Sitemap submitted and resubmitted once with Google's success confirmation. Latest report still says "Couldn't fetch", type Unknown, 0 discovered pages. Local HTTP 200/XML checks passed for 14 public URLs, robots.txt permits access, and Google's sitemap Live Test reported a successful fetch. | Recheck Google's processing result; investigate any new specific error. No exact cause is confirmed. |
| Homepage indexing | English and Hindi Live Tests both say the URL is available to Google and can be indexed. English Request Indexing was rejected with daily quota exceeded; Hindi manual submission was deferred after that limit. Google instructed retry tomorrow and gave no exact reset time. | Retry manual requests after the quota resets. Do not treat a successful Live Test or submission as indexed status. |
| Google indexing/performance reports | Page indexing report says processing data and to check again in a day or so. No indexed-page count was established. | Review when data becomes available. No guaranteed crawl, indexing date or ranking. |
| Google policy reports | Latest Search Console inspection found no manual actions and no security issues. | Monitor; this is Google's report, not a full independent security assessment. |
| OAuth consent publishing | An older note recorded testing mode. A new read-only Google Console inspection accessed the signed-in account and listed its three available projects, but did not identify the production IntimaCare OAuth client; unrelated project audience states are not production evidence. | Owner to open the Google project/client used by production. Do not publish or reconfigure an unrelated app. Owner-confirmed Google sign-in remains complete. |
| Security/privacy launch review | Read-only code/live review completed: unauthenticated history/doctor APIs denied; private pages noindex/no-store; origin/role/session/Google verification controls reviewed; production dependency audit reported zero advisories. Current tracked-file credential-pattern scan found no matches; full Git history was not re-audited. | The owner now marks privacy identity/contact, retention duration and under-18 policy complete by manual verification. Idle expiry/revoke-all and KDF work factor remain separate hardening review items. No legal or comprehensive security certification is implied. |

## Consolidated handover

The owner requested completion in one batch. Local documentation includes an [operations handover and bilingual unpublished privacy draft](OPERATIONS_HANDOVER.md), patient-request/retention procedure, secret recovery inventory and incident/recovery checklist. No policy values, retention targets or minors decisions were invented. No live privacy text, authentication code, credentials or production data were changed.

CPU optimization and Search Console investigation remain owner-deferred. Actual Google indexing and OAuth audience/publishing status remain unresolved. The latest owner-confirmed privacy, clinic content, recovery, Android/PWA/device and billing checks are complete within their stated scope. Unreported device scenarios and ongoing monitoring are separate from those completed checks. Owner-confirmed doctor, Google login and Android/Windows push checks remain complete.

The owner-approved application release has been pushed, deployed and checked as recorded above. Final release documentation is synchronized separately without changing application code. Earlier documentation-only work did not deploy anything. The owner has manually verified the privacy details. The optional reference template is not the clinic's approved policy; any future public text/consent-version change still requires separate approval. This handover is not legal sign-off or a promise of zero future charges.

## Pre-release deployed-state baseline

The preceding read-only Cloudflare browser inspection confirmed production Pages main at commit `893d645` (deployment `42cd7ef3`) and production Worker `BOOKING_ENABLED=yes`, `INDEX_PUBLIC=yes`, `GATEWAY_ONLY=yes` and the correct public origin. All 14 public URLs returned HTTP 200 without noindex and matched the 14-URL sitemap; private booking/login routes retained noindex. The old `229b4e6` release labelled booking/indexing disabled is historical, not current production. That read-only baseline inspection made no deployment or settings change. The subsequently authorized services/local-notice release is described separately above.
