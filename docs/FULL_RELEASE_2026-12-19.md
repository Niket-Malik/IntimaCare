# Full local release — 19 December 2026

Historical 19 December release evidence for the former hostname. Migration 0007 and its application rollout are now recorded as completed; Phase 2 uses `https://intimayucare.com` and requires no new migration. See [current deployment status](DEPLOYMENT_STATUS.md).

Owner authorized all current local changes after the initial snippet/favicon-only review found unrelated work. Remote main through 644dd3f was merged, preserving deployed bilingual Terms and Google Privacy code. No OAuth, Search Console ownership, scope, credential or security-rule edits are part of this release.

## Included

- Short bilingual homepage descriptions and matching Open Graph copy; homepage hours data-nosnippet without removing visible hours or changing the dedicated Hours page; stable existing 192/512 PNG favicon declarations.
- Explicit doctor completion timestamps, final transition timestamps, exception holds and a read-only retention report. Additive migration 0007 creates empty metadata objects without rewriting/backfilling existing appointments/users. No automatic expiry or purge; former date-cutoff purge rejects requests.
- Inspection-only backup report/source/example; no backup discovery, decrypt, rotation, scheduling or deletion performed. Historical 30-day example is not a new public commitment.
- Latest accumulated OAuth/Search Console/readiness documentation. Earlier local-only/no-push statements describe historical scope and are superseded by this approval for this release.

## Fresh checks before release

Typecheck, 34 unit tests, production build, gateway integration and Worker dry-run passed. Full browser run passed 59 cases; three services tests expected old homepage SEO and failed. Their assertions were updated only for the new homepage copy; the targeted rerun passed all 3. All 62 browser cases therefore passed across the full run and corrected targeted rerun; no fresh all-green full-suite rerun is claimed. Production read-only D1 quick_check was ok, foreign_key_check empty; only migration 0007 pending. Prior Worker binding names/types and public clinic fingerprints were captured privately for comparison without printing secrets or patient data.

## Release execution

Pending execution/verification. Apply only migration 0007 before the new API, retain runtime bindings/secrets and existing public origin/booking/indexing settings, use the exact source commit guard for the Pages artifact, then verify public EN/HI descriptions, visible hours, favicons, preserved Privacy/Terms and private noindex. Do not submit a booking or exercise completion/holds on production records.

Only /en and /hi manual recrawl requests are approved. Stop if quota blocks either. Never resubmit sitemap or request all sitemap URLs in this release. Google chooses snippet/favicon presentation; no guarantee.

## Verified production outcome

Application source commit: c89f5b616faa096810f452a14a265972ffe92b57, pushed to GitHub main. Worker version e532c9c7-7242-4a5b-82f5-d153cfcc16c6 deployed successfully. Pages production deployment 74d396ae (production alias intimacare-clinic.pages.dev) uploaded successfully with the matching source commit.

Migration 0007 applied successfully; production now records seven migrations. Post-migration quick_check ok, foreign_key_check empty, lifecycle table empty: no final-date backfill. No patient/appointment operation, backup deletion/rotation or production test booking was performed. Migration is additive schema, not a record-purge operation.

Fresh live checks passed for EN/HI at 360/1366 px: exact short descriptions and Open Graph descriptions, both PNG favicon declarations, visible seven-day hours section with homepage data-nosnippet, no horizontal overflow, retained Google Privacy/Terms. Public clinic bootstrap fingerprints matched the pre-release versions, including profiles/photos/settings. Both public PNG URLs returned 200/image/png with correct square dimensions. Private doctor login/dashboard/account/booking responses retained noindex. Existing non-asset runtime binding metadata, including secret names/types, matched before/after; secret values were not exported/replaced.

All 62 browser cases passed across the original 59-pass run and corrected three-case rerun. The initial failures were only old homepage metadata expectations. Typecheck, 34 unit tests, production build, gateway integration and Worker dry-run passed. An ad-hoc live Terms check initially used wrong capitalization (Terms of Use versus actual Terms of use); a heading/section check confirmed both policy pages were intact. No production content correction was needed.

Recrawl requests are the remaining immediate step, limited to /en and /hi and subject to Google's quota. No sitemap resubmission is authorized/performed. Snippet/favicon selection and refresh timing remain Google's decisions.
