# Approved bilingual Terms of Use — local implementation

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

The production rollout and Branding URL save are now owner-authorized in that order, with actual success to be verified separately. The OAuth app remains in its previously observed Testing state until rechecked; see [OAuth review](OAUTH_AUDIENCE_REVIEW.md). No claim is made that Google has accepted the proposed Terms URL or approved the Terms content.

Completed local checks: typecheck, 26 unit tests, production build, gateway integration and 52 browser tests passed. After the final link-style change, rebuild and all four targeted Terms cases passed again. This is isolated/local evidence, not by themselves a production rollout or Google review result.

Files for this Terms task: `shared/terms.ts`, `shared/clinic.ts`, `backend/db.ts`, `frontend/src/public.tsx`, `frontend/src/style.css`, `tests/unit/terms.test.ts`, `tests/e2e/terms.spec.ts`, this guide, `docs/TESTING_REPORT.md`, `README.md`, `docs/DEPLOYMENT_STATUS.md`, `docs/PRODUCTION_READINESS_CHECKLIST.md`, `docs/GOOGLE_SIGN_IN.md` and `docs/OAUTH_AUDIENCE_REVIEW.md`. Other pending OAuth-review documentation edits were preserved.
