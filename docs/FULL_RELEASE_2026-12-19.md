# Full local release — 19 December 2026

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
