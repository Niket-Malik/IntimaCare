# Google OAuth audience review — 19 December 2026

## Google Branding privacy release — preparation

The owner explicitly narrowed this task to branding and approved publishing the Google Sign-In disclosure. Backup restoration, destination discovery and rotation are excluded; the latest non-fixed backup wording supersedes the previous fixed-expiry requirement for this branding task. Existing unrelated privacy text and other legal sections are retained. No patient/appointment records, OAuth credentials or database schema are changed. Pending local retention/completion work is excluded from this release.

Fresh read-only Google checks confirmed the existing account has project Owner (Legacy) and Search Console Settings says “You are a verified owner” for the exact Pages URL property. The account identities matched privately; no identifiers, IAM grants or Search Console ownership changes were made. Google Console actions/results will be recorded after they occur.


## Current result

**External / Testing; three approved Branding URLs saved and persisted; Publish app enabled but not clicked.** Approved bilingual Terms are deployed and verified in both languages. Verification Center currently says no verification is required because of Testing; post-publication requirements remain unverified. Detailed completed actions are recorded at the end of this report.

## Initial read-only result (historical)

**Observed Audience: External / Testing. Publication: blocked pending Branding completion and owner approval.** No Google setting was changed, no verification was submitted and no patient login was tested. No deployment or production data change was made. Existing owner-confirmed first-time/returning Google login remains complete; it is not proof of published status.

## Project identification and evidence boundary

Repository OAuth setup instructions, production callback derivation and scope configuration were read first. The existing signed-in Google Console session exposed the project display name **My First Project** and a Web application client labelled **IntimaCare Production**. Its full identifier matched the ignored local configuration reference in memory; neither the identifier nor credentials are reproduced here. Its only observed JavaScript origin and callback match the current public website:

- Origin: `https://intimacare-clinic.pages.dev`
- Callback: `https://intimacare-clinic.pages.dev/api/auth/google/callback`

The combined client label, private identifier match and exact production URLs identify the production-configured client examined in this review. The deployed Worker secret value was not exported or re-read, so exact equality to the current live secret binding was not independently proved. No login-start request was used for discovery: that endpoint writes an OAuth attempt to D1. No client secret was revealed, copied, downloaded or changed. Do not publish project IDs, project numbers, client IDs, private contact addresses or credentials in this report.

## Initial read-only Console observations (historical)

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

## Initial proposed corrections (historical; URL save completed below)

Ask the owner to approve these precise external changes before editing Google configuration:

1. Application homepage: `https://intimacare-clinic.pages.dev/en`.
2. Privacy-policy link: `https://intimacare-clinic.pages.dev/en/privacy`.
3. Terms link: `https://intimacare-clinic.pages.dev/en/privacy#policy-1` (the existing terms section). Check whether Google accepts the anchored URL; do not invent or deploy a replacement page without approval.
4. Review declaring only the already-requested basic identity scopes (`openid`, email and profile) in Data Access. The empty Console list is an observed configuration gap to review, not proof that it caused a login failure. Do not add sensitive/restricted scopes.

Preserve the existing client, origin, callback, secret values and site. Do not create replacement credentials or broaden access to unrelated Google APIs. After the approved Branding save, re-read Audience and Verification Center; explain any new requirement before publishing or submitting verification. Domain ownership and brand checks must follow Google's process. Never bypass a review, consent or security warning. Publishing and brand verification are separate states.

## Google guidance checked on the review date

- Google's [OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview) documents an exception for basic identity-only scopes: successful access can occur while an External app is in Testing. Therefore neither successful owner login nor the generic Console test-user text proves publication or the full audience restrictions for this specific flow.
- Google's [brand verification guidance](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification) distinguishes publishing from brand verification and describes homepage, privacy and domain ownership checks. Review the live requirements after configuration is complete; no approval or review duration is guaranteed here.

## Initial remaining steps (superseded below)

Owner approval of the exact Branding URLs and scope-declaration review is required. Then complete only those approved settings, inspect the resulting Google requirements and obtain any required action-time publishing/submission approval. If Google requests ownership verification or manual review, the owner/Google must complete it. No patient sign-in retest or app deployment is authorized by this documentation update. No commit or push was performed.

## Subsequent local Terms approval — 19 December 2026

Read-only browser review confirmed that `/en/privacy#policy-1` was the actual Terms of use section, containing only the old single sentence; homepage/privacy were publicly reachable. The owner then approved the expanded bilingual Terms draft for local site source and documentation only. It is now implemented locally with links to the existing same-language Privacy Policy; the policy itself and database data are unchanged. See [approved Terms implementation](TERMS_OF_USE.md). No Google field was saved and no publishing/review submission or production deployment was performed. The proposed production URL remains unchanged; Google acceptance and production availability of the expanded copy require separate approval/actions.

## Approved next action — Terms rollout, then Branding URL save

The owner subsequently approved committing/pushing and deploying the approved bilingual Terms source, followed by live English/Hindi verification. Only after that verification may the operator save the previously checked Homepage, Privacy and Terms URLs in Branding. This is not approval to change OAuth scopes, click Publish, submit Google verification or modify clinic/patient database data. Actual rollout/save results and new requirements must be recorded from observed outcomes.

## Completed approved rollout and Branding save — 19 December 2026

Application source `2ffa66a98dd5771151db53d4fbb1a35f2faec6da` was committed/pushed and deployed to the existing private Worker (version `8ed341a1-dd05-43f9-b2ea-07a70bc8c69b`) and Pages gateway (deployment `1469654d-7a86-4294-be39-650872a800ec`).

Read-only live Chromium checks passed for English/Hindi Terms at 360 and 1366 px: HTTP 200, complete approved text, four subsections, same-language Privacy Policy links/anchor navigation and no horizontal overflow. The Privacy Policy matched its pre-release live baseline exactly. Both doctor-login language routes retain noindex. Before/after hashes matched for users, appointments, content, migration history, recovery and push subscriptions; runtime bindings and ten secret-binding names were preserved. Automatic Pages production deployments remain disabled; booking/indexing remain enabled and local mode unset. No production booking, patient login, content save or SQL write was performed.

Only the approved Homepage (`https://intimacare-clinic.pages.dev/en`), Privacy (`https://intimacare-clinic.pages.dev/en/privacy`) and Terms (`https://intimacare-clinic.pages.dev/en/privacy#policy-1`) URLs were saved in Google Auth Platform Branding after live verification. Google displayed “Branding changes saved!”; reopening Branding showed all three persisted values and a disabled Save button. This confirms configuration acceptance, not legal approval or verified/published branding. Audience remains External / Testing; Publish app is now enabled. Verification Center says verification is not required because the app is in Testing. No Publish, Verify Branding, review submission, scope/client/credential/callback change was performed. Exact post-publication requirements have not been exposed or bypassed.

Next OAuth action requires separate owner approval to use Publish app and inspect any ensuing Google requirements; stop before any verification submission, scope change or additional unapproved action. Google’s current documentation distinguishes publication from brand verification, requires domain ownership/accurate public branding for brand review, and notes the identity-only scope exception in Testing. The existing basic-scope declaration gap remains recorded; scopes were not changed. Direct equality to the non-exported live client secret binding remains unverified. Existing owner-confirmed login/device checks remain owner evidence.

## Basic scope declaration — 19 December 2026

The existing Google identity scopes were declared in Data Access using the Console’s equivalent userinfo.email/userinfo.profile entries plus openid. Google confirmed “Data access changes saved!”; only these three non-sensitive identity entries appeared and sensitive/restricted lists remained empty. Runtime scopes/client/credentials are unchanged.
