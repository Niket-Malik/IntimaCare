# Google OAuth Branding review history

## Current production context

External / In production was verified before the domain cutover. On 27 December the existing OAuth client's origin and callback were changed to `https://intimayucare.com` and `https://intimayucare.com/api/auth/google/callback`; Branding links/domain were also changed and Google showed the review remained in progress. Domain Property ownership subsequently succeeded in Search Console. The redesigned website uses IntimaYucare and Logo B. Google consent-screen branding and review outcome remain unverified after redesign; they are separate owner/provider follow-up. No OAuth Console changes, scope/credential changes or submission are included in Phase 2 release. [Current configuration](GOOGLE_SIGN_IN.md).

## Historical 19 December records

Earlier URLs, review timestamps, commit mappings and pending items below reflect that review stage, not present-day configuration.


Current production Branding settings use `https://intimayucare.com`; Google updated the existing verification request and still shows under review. Prior dated evidence below refers to the old domain. See [cutover](CUSTOM_DOMAIN_CUTOVER.md).

Updated 19 December 2026 from existing local Git objects and previously recorded Console/live/test evidence. This is a documentation-only reconciliation: no new test/build, Google/Cloudflare/live inspection, indexing request, booking, data change, Git commit/push or deployment was performed. Earlier checks are historical evidence, not fresh retests.

## Latest recorded Google status

- Audience: **External / In production**.
- Branding Homepage, Privacy and Terms URLs are saved; existing approved IntimaCare icon is saved.
- Only the existing basic identity scopes are declared: `openid`, email and profile (Console shows the equivalent userinfo.email/userinfo.profile names). Sensitive/restricted lists were empty. Runtime scopes and OAuth credentials were unchanged.
- Branding verification was successfully submitted after the owner personally completed the required questionnaire. Google confirmed **Your branding is currently under review** and that Trust and Safety received the form.
- Homepage ownership requirements are under review. The automated ownership finding was appealed with previously verified same-account project Owner and Search Console verified-owner evidence. No IAM or Search Console access was added.
- **Publish branding is not enabled in the latest recorded observation.** Review acceptance is not branding approval/publication.
- Google’s panel estimated a first email within 3–5 days and a review that could take up to 4–6 weeks. These estimates are not guarantees, deadlines or a newly checked current ETA. The panel said the last approved consent screen remains in use.

Saved URLs: [Homepage](https://intimacare-clinic.pages.dev/en), [Privacy](https://intimacare-clinic.pages.dev/en/privacy), [Terms](https://intimacare-clinic.pages.dev/en/privacy#policy-1).

## Scope decision

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

## Confirmed commit mapping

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

## Remaining Google work

Wait for the review/contact email, then publish branding only if enabled. No new legal identity statement/document or access grant may be invented/submitted. The prior unchecked-questionnaire pause is superseded: the owner completed it and final submission succeeded. Homepage ownership review is a Google review item, not an instruction to add owners or change credentials.

[Consolidated readiness and pending work](DEPLOYMENT_STATUS.md).
