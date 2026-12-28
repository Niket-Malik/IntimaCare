# Categorized consultation services

Current IntimaYucare implementation preserves the shared catalog and editor. Production `https://intimayucare.com/en/services` and `/hi/services` share the homepage data. Phase 2 brand-only compatibility applies on reads; no source migration or catalog replacement. The dated release notes below are historical.

The owner-approved application source `9313367` was pushed and deployed on 19 December 2026 together with the local-only Demo notice change. Live bilingual category checks passed at mobile, tablet and desktop widths. See [deployment status](DEPLOYMENT_STATUS.md) for the verified runtime rollout; subsequent documentation-only commits do not alter the application bundles.

## Content and presentation

The homepage and Services page reuse the same catalog component. Men is selected on each page load. Men, Women and Couples tabs stick below the existing measured site header while their catalog scrolls. Arrow keys, Home and End select/focus tabs; Tab enters the selected tab and its labelled panel. Colors use existing theme variables, including dark and high-contrast modes.

The existing four Men titles and all saved bilingual descriptions are preserved. Eight suggested consultation topics are defined once in [the shared catalog](../shared/service-categories.ts):

| Women | Hindi |
| --- | --- |
| Menstrual Health Concerns | मासिक धर्म से जुड़ी चिंताएँ |
| PCOS-Related Health Concerns | PCOS से जुड़ी स्वास्थ्य चिंताएँ |
| Menopause and Midlife Wellness | रजोनिवृत्ति और मध्य आयु में सेहत |
| Fertility and Reproductive Health Concerns | प्रजनन क्षमता और प्रजनन स्वास्थ्य से जुड़ी चिंताएँ |

| Couples | Hindi |
| --- | --- |
| Preconception Health Consultation | गर्भधारण की योजना से पहले स्वास्थ्य परामर्श |
| Family Planning Consultation | परिवार नियोजन परामर्श |
| Fertility Concerns Consultation | प्रजनन क्षमता से जुड़ी चिंताओं पर परामर्श |
| Shared Reproductive Health Consultation | दंपतियों के प्रजनन स्वास्थ्य पर साझा परामर्श |

The shared catalog contains the full bilingual descriptions. These are suggested discussion topics, without diagnostic, treatment, cure or outcome promises. The owner has approved this release of the suggested topics. The clinic can review and revise their suitability and both languages in Website Content, including the new Why Choose copy. No additional qualification, privacy or medical-result claim has been introduced. This note does not assert doctor approval of the proposed topics.

## Add-button correction — released 19 December 2026

The previous button disabled on the total service count (12), which was already reached by the default 4+4+4 catalog. The correction uses the same shared per-category limit and validation as the server: 12 per category, 36 total. An Add button is enabled when its category is below its limit, its existing entries have valid English/Hindi titles and summaries, and a save is not in progress. One incomplete new entry blocks another Add in that category until completed or removed. Detailed descriptions may remain blank.

Required service fields are trimmed, must not be whitespace-only, and retain the existing 4,000-character maximum per language. Client field errors are translated and associated with inputs; invalid saves are rejected server-side before any write. Existing incomplete legacy records remain readable without being removed; they must be completed before a new content save. No services are automatically deleted or replaced, and the existing request-size limit is unchanged.

## Existing D1 content storage

Services remain in the existing `content.data` JSON record, with a validated `category` of `men`, `women` or `couples`. No new D1 tables, SQL schema migration, appointment fields, doctor accounts or booking selection are needed. The Add-button correction allows up to 12 services per category (36 total); the previous released global limit of 12 caused all Add buttons to be disabled at the default catalog size.

For legacy records whose services have no categories, the read adapter assigns Men to the existing entries without replacing their text, appends the shared suggested topics and supplies the requested Why Choose copy. This conversion does not write the database. The next authorized Website Content save persists the categorized services and copy using the existing validated/revision-guarded API. Once categorized, saved edits and deletions are respected and suggested topics are not automatically added again. New/empty development content uses the same shared defaults. The historical service SQL seed remains intact and is read through this compatibility path.

The editor groups services by category and allows bilingual title, summary and detail edits, removal and adding entries within the existing limit. Homepage previews and Services use the saved clinic content. Public server-rendered metadata describes the default visible Men catalog; it does not advertise hidden tabs as the initial visible content. Book Appointment links remain the existing language-specific booking URLs with no concern or patient data appended.

## Verification scope

Local tests cover old JSON compatibility, preservation of Men edits and unrelated clinic settings, validation, stable categorized saves/removals, all three categories in both languages on homepage/Services, keyboard tabs, sticky offsets, mobile/tablet/desktop overflow and dark/high-contrast accessibility. The isolated doctor workflow edits bilingual summaries in all three categories, saves through Website Content, confirms persistence through the API and checks the same text on both public views. Existing booking, authentication, role, contact and two-profile checks remain part of the full regression suite.

See the [testing report](TESTING_REPORT.md) for actual results. Deployment of this code uses existing cloud resources and does not require a production database write, migration or booking test.

## Files changed for this update

- Shared catalog/defaults/validation: [service-categories.ts](../shared/service-categories.ts), [clinic.ts](../shared/clinic.ts), [validation.ts](../shared/validation.ts).
- Existing content adapter and default-visible catalog metadata: [db.ts](../backend/db.ts), [index.tsx](../backend/index.tsx).
- Shared public catalog, editor, theme styles and labels: [public.tsx](../frontend/src/public.tsx), [dashboard.tsx](../frontend/src/dashboard.tsx), [style.css](../frontend/src/style.css), [words.ts](../frontend/src/words.ts).
- Regression coverage: [service-categories.test.ts](../tests/unit/service-categories.test.ts), [services.spec.ts](../tests/e2e/services.spec.ts), [workflow.spec.ts](../tests/e2e/workflow.spec.ts).
- Documentation: this guide and [TESTING_REPORT.md](TESTING_REPORT.md). Earlier deployment/manual-verification documentation is included in the approved documentation release.

Pre-release results: typecheck, 21 unit tests, 35 Chromium browser tests, production build and the gateway integration test passed. The owner subsequently authorized documentation updates, push and deployment; release checks are repeated before that approved release.
