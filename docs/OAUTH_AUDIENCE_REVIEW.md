# Google OAuth audience review — 19 December 2026

## Current Google outcome — manual review submitted

On 19 December 2026 the owner personally completed the mandatory Verification Questionnaire acknowledgements and instructed the operator to continue. The operator inspected the enabled Submit for verification action and submitted it without changing the owner's answers or declarations. Google then displayed **Your branding is currently under review**.

View verification progress confirmed that the Trust and Safety team has received the form and that homepage requirements are currently under review. Google says it will contact the configured email if needed, indicates the first email within 3–5 days and an overall review that can take up to 4–6 weeks. These are Google's displayed estimates, not guarantees. The panel says the last approved consent screen is still in use.

The OAuth app remains External / In production. This is an accepted review submission, not completed brand verification or published branding. Publish branding is not currently enabled; it can be completed only after Google makes it available. No new document, credentials, scopes, IAM owner, Search Console owner, production deployment or patient/appointment data change was made during this submission step. The existing privacy release and its passing checks remain unchanged.

**Next step:** wait for Google's review/contact email; respond only with verified information and obtain owner input for any newly requested legal statement, document or access grant. Do not create duplicate submissions, cancel review or edit Branding while review is active. The earlier pause and automated ownership finding below are historical and superseded by this successful manual-review submission.


## Previous Google outcome — manual-review final submission paused (historical)

The OAuth app remains **External / In production**. The approved bilingual Privacy disclosure is live; the existing clinic icon and Homepage/Privacy/Terms URLs are saved. Exactly the existing three non-sensitive identity scope declarations are saved; runtime scopes and credentials are unchanged. The same existing account was observed as project Owner (Legacy) and verified owner of the exact Search Console URL-prefix property. No IAM/Search Console grants were added.

The authorized Verify branding evaluation was submitted. Google returned one issue: the homepage website is not registered to the operator, with instructions to verify ownership and wait 24 hours before retrying. The existing same-account verified-owner evidence was supplied in the authorized additional-review form without credentials or other private identifiers. The appeal reason selected was The finding is incorrect. No claim was made to own the shared pages.dev parent domain.

After Confirm, Google opened a mandatory Verification Questionnaire, including the acknowledgement that the operator has read the submission requirements and the application meets all requirements. This blanket compliance attestation was not independently established by the configuration/code checks. Under the owner's instruction not to submit unverified statements, the acknowledgement was left unchecked and the final Submit for verification action was not taken. No additional-review case acceptance or published-brand approval is claimed. The other acknowledgement concerns CASA only if restricted scopes are requested; this application requests no such scopes and no paid assessment was initiated.

**Remaining:** the responsible owner must review/affirm the required compliance declaration before the manual-review submission can finish, or follow Google's ownership-propagation advice and retry the automated check after its stated wait. Do not add owners, change domains, broaden scopes or toggle audience as a workaround. Publish branding was not enabled; it remains dependent on Google's successful review. No mandatory legal identity document was requested at the inspected step. Never describe a saved logo, submitted automated evaluation or filled appeal form as an approved/published brand.

The final full local checks passed typecheck, 28 unit tests, build, gateway integration and 56 browser cases. GitHub Verify run 17 for application source cc9acfd completed successfully. Production before/after record hashes and bindings matched. Backup discovery/restoration/rotation and pending completion/retention code were excluded from this release.


## Google Branding privacy release — deployed; evaluation submitted

The owner explicitly narrowed this task to branding and approved publishing the Google Sign-In disclosure. Backup restoration, destination discovery and rotation are excluded; the latest non-fixed backup wording supersedes the previous fixed-expiry requirement for this branding task. Existing unrelated privacy text and other legal sections are retained. No patient/appointment records, OAuth credentials or database schema are changed. Pending local retention/completion work is excluded from this release.

Fresh read-only Google checks confirmed the existing account has project Owner (Legacy) and Search Console Settings says “You are a verified owner” for the exact Pages URL property. The account identities matched privately; no identifiers, IAM grants or Search Console ownership changes were made. Google Console actions/results will be recorded after they occur.


## Current result

**External / In production.** The privacy release is deployed, the approved existing logo and three basic identity scope declarations are saved, existing project/Search Console ownership association is verified, and Verify branding was submitted. Google then flagged ownership; final manual-review submission is paused at a mandatory compliance declaration. The current outcome above supersedes the historical preparation notes.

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

## Production privacy rollout — 19 December 2026

Source `cc9acfd934b0eca3f7b60c8c68ec20ad6c9a597f` was pushed to GitHub main and deployed to private Worker version `a0bbbd25-4dc3-49b1-9c81-b3dfc5cfd5f1` and Pages deployment `ac7ba569-9622-4f90-a87b-4e7763b9335f`. Live English/Hindi Privacy sections at 360/1366 px returned 200 and matched the complete approved disclosure appended to the previous live policy. Existing Terms/other legal sections and consent version matched the pre-release baseline; Contact links navigated to the same-language existing page with no overflow. Public home pages remained indexable and doctor-login pages noindex. Before/after production hashes matched for users, appointments, content, migrations, recovery and push subscriptions; runtime bindings/ten secret names and disabled automatic Pages deployment were preserved. No schema migration, booking, login retest or production content/data save was submitted.

The existing approved 192px clinic icon was uploaded and saved in Branding; Google confirmed “Branding changes saved!” and showed Current App logo. Homepage, Privacy and anchored Terms URLs remained correct. Project Owner and Search Console verified-owner identity association were confirmed read-only. Only the existing three basic identity scope declarations were saved. Branding evaluation/result is recorded separately when actually observed; uploading/saving is not verification approval.

## Google evaluation submitted — 19 December 2026

After successful production Privacy verification, the saved Branding page’s Information and summary control opened Verification status. Its Verify branding action was submitted under owner authorization. Google immediately displayed “Verification in progress…”. This is evidence of submission, not approval or published branding. No new legal statement, identity document, IAM grant, paid service or credential change was requested/submitted. Result and Publish branding outcome must be recorded from subsequent observed status.

## Automated branding result and additional review

Google returned one automated issue: “The website of your home page URL \"https://intimacare-clinic.pages.dev/en\" is not registered to you.” The UI instructed verifying ownership and waiting 24 hours before retrying. This conflicts with the fresh same-account Search Console verified-owner and project Owner evidence recorded above; no ownership grant/change was made. The authorized additional-review path (“I believe the issues found are incorrect”) was selected, and Proceed opened Prepare for verification. Manual review submission is not claimed until its final confirmation/result is observed. Google displayed an indicative 2–3 business-day review estimate, not a guaranteed completion time.
