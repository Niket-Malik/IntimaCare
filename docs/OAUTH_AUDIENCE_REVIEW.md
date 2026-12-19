# Google OAuth audience review — 19 December 2026

## Result

**Observed Audience: External / Testing. Publication: blocked pending Branding completion and owner approval.** No Google setting was changed, no verification was submitted and no patient login was tested. No deployment or production data change was made. Existing owner-confirmed first-time/returning Google login remains complete; it is not proof of published status.

## Project identification and evidence boundary

Repository OAuth setup instructions, production callback derivation and scope configuration were read first. The existing signed-in Google Console session exposed the project display name **My First Project** and a Web application client labelled **IntimaCare Production**. Its full identifier matched the ignored local configuration reference in memory; neither the identifier nor credentials are reproduced here. Its only observed JavaScript origin and callback match the current public website:

- Origin: `https://intimacare-clinic.pages.dev`
- Callback: `https://intimacare-clinic.pages.dev/api/auth/google/callback`

The combined client label, private identifier match and exact production URLs identify the production-configured client examined in this review. The deployed Worker secret value was not exported or re-read, so exact equality to the current live secret binding was not independently proved. No login-start request was used for discovery: that endpoint writes an OAuth attempt to D1. No client secret was revealed, copied, downloaded or changed. Do not publish project IDs, project numbers, client IDs, private contact addresses or credentials in this report.

## Read-only Console observations

| Area | Observed state |
| --- | --- |
| Audience | External; **Testing**. Publish app button disabled. Console instructs the operator to complete Branding configuration. |
| Client | Web application named IntimaCare Production; observed origin/callback match the public site; no localhost URLs appeared in the inspected client. No client edit was saved. |
| Branding name | IntimaCare. |
| Support/developer contacts | Configured; private addresses omitted. Their suitability is an owner decision, not independently certified. |
| Application homepage | Blank. |
| Application privacy-policy link | Blank. |
| Application terms-of-service link | Blank. |
| Authorized domain | Current public Pages hostname is listed. This is not proof that Google brand/domain verification is complete. |
| Data Access | Non-sensitive, sensitive and restricted scope lists all displayed no rows. |
| Actual application scope request | Source requests exactly `openid email profile`; no sensitive/restricted API scope is requested by this login flow. |
| Verification Center | Says verification is not required **because the app is in Testing**. This does not establish what Google will require after Branding completion/publication. No submission made. |

Public GET checks returned HTTP 200 for English/Hindi home and privacy pages. The privacy page includes existing privacy and terms sections (`policy-0`, `policy-1`). Reachability is not a legal-completeness or Google-approval judgment. Existing owner privacy decisions remain user-verified.

## Proposed corrections — not applied

Ask the owner to approve these precise external changes before editing Google configuration:

1. Application homepage: `https://intimacare-clinic.pages.dev/en`.
2. Privacy-policy link: `https://intimacare-clinic.pages.dev/en/privacy`.
3. Terms link: `https://intimacare-clinic.pages.dev/en/privacy#policy-1` (the existing terms section). Check whether Google accepts the anchored URL; do not invent or deploy a replacement page without approval.
4. Review declaring only the already-requested basic identity scopes (`openid`, email and profile) in Data Access. The empty Console list is an observed configuration gap to review, not proof that it caused a login failure. Do not add sensitive/restricted scopes.

Preserve the existing client, origin, callback, secret values and site. Do not create replacement credentials or broaden access to unrelated Google APIs. After the approved Branding save, re-read Audience and Verification Center; explain any new requirement before publishing or submitting verification. Domain ownership and brand checks must follow Google's process. Never bypass a review, consent or security warning. Publishing and brand verification are separate states.

## Google guidance checked on the review date

- Google's [OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview) documents an exception for basic identity-only scopes: successful access can occur while an External app is in Testing. Therefore neither successful owner login nor the generic Console test-user text proves publication or the full audience restrictions for this specific flow.
- Google's [brand verification guidance](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification) distinguishes publishing from brand verification and describes homepage, privacy and domain ownership checks. Review the live requirements after configuration is complete; no approval or review duration is guaranteed here.

## Remaining steps

Owner approval of the exact Branding URLs and scope-declaration review is required. Then complete only those approved settings, inspect the resulting Google requirements and obtain any required action-time publishing/submission approval. If Google requests ownership verification or manual review, the owner/Google must complete it. No patient sign-in retest or app deployment is authorized by this documentation update. No commit or push was performed.

## Subsequent local Terms approval — 19 December 2026

Read-only browser review confirmed that `/en/privacy#policy-1` was the actual Terms of use section, containing only the old single sentence; homepage/privacy were publicly reachable. The owner then approved the expanded bilingual Terms draft for local site source and documentation only. It is now implemented locally with links to the existing same-language Privacy Policy; the policy itself and database data are unchanged. See [approved Terms implementation](TERMS_OF_USE.md). No Google field was saved and no publishing/review submission or production deployment was performed. The proposed production URL remains unchanged; Google acceptance and production availability of the expanded copy require separate approval/actions.

## Approved next action — Terms rollout, then Branding URL save

The owner subsequently approved committing/pushing and deploying the approved bilingual Terms source, followed by live English/Hindi verification. Only after that verification may the operator save the previously checked Homepage, Privacy and Terms URLs in Branding. This is not approval to change OAuth scopes, click Publish, submit Google verification or modify clinic/patient database data. Actual rollout/save results and new requirements must be recorded from observed outcomes.
