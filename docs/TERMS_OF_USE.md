# Approved bilingual Terms of Use — deployed implementation

The current IntimaYucare Terms URL is `https://intimayucare.com/en/privacy#policy-1` (Hindi: `https://intimayucare.com/hi/privacy#policy-1`). The approved legal meaning, consent version and links were preserved in Phase 2. The original release and OAuth save records below are historical; no new Google review or consent change was made in this release.

## Current reconciliation

Terms source 2ffa66a was previously deployed and verified. The later cc9acfd Privacy release preserved those Terms and added the approved Google disclosure. Documentation commits 8f99021 and 644dd3f record the intermediate Google requirement and accepted final manual-review submission respectively. Latest recorded OAuth Audience is External / In production; Branding URLs are saved, verification is under review, homepage ownership review is pending and Publish branding is not enabled. No tests or live checks were rerun for this documentation reconciliation. Backup automation/additional retention cleanup are owner-declared out of scope and not blockers; approved Privacy commitments remain unchanged. Earlier local-only approval, Testing and pending-submission wording below is historical, superseded by [current status](DEPLOYMENT_STATUS.md).


On 19 December 2026 the owner approved the English/Hindi plain-language Terms draft for the existing Terms section. The clinic confirmed that guests can view/cancel through their private link and that clinic contact details are published. That initial approval was limited to local source/documentation. The owner subsequently approved committing/pushing and deploying these Terms, then saving only the previously reviewed Homepage/Privacy/Terms URLs after live verification. Production content/database writes, OAuth scopes, Publish and verification submissions remain excluded.

The approved copy is defined once in [shared/terms.ts](../shared/terms.ts). It covers appointment requests and clinic acceptance, cancellation when available, accurate contact details and authorized website/link use, plus a link to the existing Privacy Policy. It adds no fixed cancellation deadline, refund rule, legal guarantee or unsupported clinic rule. This is the owner's content approval, not independent legal or Google approval.

## Existing page and links

| Language | Existing Terms section | Privacy link inside Terms |
| --- | --- | --- |
| English | `/en/privacy#policy-1` | `/en/privacy#policy-0` |
| Hindi | `/hi/privacy#policy-1` | `/hi/privacy#policy-0` |

The existing Privacy Policy is not changed. Other legal sections, their headings/IDs and the existing consent version are also unchanged. Terms are rendered as four readable subsections rather than as a single long paragraph. Text is React-escaped; no HTML from the editor is injected. Only recognized Privacy Policy label text becomes a same-language internal link.

## No database change

The defaults use the approved Terms. On content reads, only the known old one-line Terms (including its earlier draft-prefixed form) are replaced in memory, separately for each language. All other legal content is retained and custom Terms language is preserved. The adapter neither writes D1 nor changes appointments, credentials or migration history. The dashboard may display this adapted content through its existing content reader; this implementation does not click Save or persist it.

The owner has now separately approved production deployment of this read-only Terms adaptation. Any explicit persisted legal-content/consent-version update remains outside that approval. Do not infer approval for a database write from this local implementation. Any subsequent clinic custom edit remains authoritative because it no longer matches the recognized legacy sentence.

## Verification

Unit coverage checks legacy upgrade without mutation or SQL writes, unchanged Privacy Policy/other legal sections/consent version, custom language preservation and schema length limits. Local browser coverage checks the complete approved English/Hindi text, all four subsections, the actual clickable Privacy Policy targets, anchor navigation, mobile/desktop overflow and scoped accessibility. See [testing report](TESTING_REPORT.md) for actual completed results.

The approved production rollout and Branding URL save are completed as recorded below. The OAuth app remains Testing after recheck; see [OAuth review](OAUTH_AUDIENCE_REVIEW.md). No Google legal-content or brand approval is claimed.

Completed local checks: typecheck, 26 unit tests, production build, gateway integration and 52 browser tests passed. After the final link-style change, rebuild and all four targeted Terms cases passed again. This is isolated/local evidence, not by themselves a production rollout or Google review result.

Files for this Terms task: `shared/terms.ts`, `shared/clinic.ts`, `backend/db.ts`, `frontend/src/public.tsx`, `frontend/src/style.css`, `tests/unit/terms.test.ts`, `tests/e2e/terms.spec.ts`, this guide, `docs/TESTING_REPORT.md`, `README.md`, `docs/DEPLOYMENT_STATUS.md`, `docs/PRODUCTION_READINESS_CHECKLIST.md`, `docs/GOOGLE_SIGN_IN.md` and `docs/OAUTH_AUDIENCE_REVIEW.md`. Other pending OAuth-review documentation edits were preserved.

## Production result — 19 December 2026

Application source `2ffa66a98dd5771151db53d4fbb1a35f2faec6da` was committed/pushed and deployed to the existing private Worker (version `8ed341a1-dd05-43f9-b2ea-07a70bc8c69b`) and Pages gateway (deployment `1469654d-7a86-4294-be39-650872a800ec`).

Read-only live Chromium checks passed for English/Hindi Terms at 360 and 1366 px: HTTP 200, complete approved text, four subsections, same-language Privacy Policy links/anchor navigation and no horizontal overflow. The Privacy Policy matched its pre-release live baseline exactly. Both doctor-login language routes retain noindex. Before/after hashes matched for users, appointments, content, migration history, recovery and push subscriptions; runtime bindings and ten secret-binding names were preserved. Automatic Pages production deployments remain disabled; booking/indexing remain enabled and local mode unset. No production booking, patient login, content save or SQL write was performed.

Only the approved Homepage (`https://intimacare-clinic.pages.dev/en`), Privacy (`https://intimacare-clinic.pages.dev/en/privacy`) and Terms (`https://intimacare-clinic.pages.dev/en/privacy#policy-1`) URLs were saved in Google Auth Platform Branding after live verification. Google displayed “Branding changes saved!”; reopening Branding showed all three persisted values and a disabled Save button. This confirms configuration acceptance, not legal approval or verified/published branding. At that earlier URL-save step, Audience was External / Testing and Publish app became enabled; no Publish or review was submitted in that step. The subsequent separately approved Publish app action was observed as External / In production. Branding remains not shown/unverified; no sensitive/restricted data-access verification is required. The current local retention preparation makes no Google change. See the current OAuth result for the submission blocker.
