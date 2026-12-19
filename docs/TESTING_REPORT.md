# Testing report

## Google Branding privacy release — preparation

The owner explicitly narrowed this task to branding and approved publishing the Google Sign-In disclosure. Backup restoration, destination discovery and rotation are excluded; the latest non-fixed backup wording supersedes the previous fixed-expiry requirement for this branding task. Existing unrelated privacy text and other legal sections are retained. No patient/appointment records, OAuth credentials or database schema are changed. Pending local retention/completion work is excluded from this release.

Fresh read-only Google checks confirmed the existing account has project Owner (Legacy) and Search Console Settings says “You are a verified owner” for the exact Pages URL property. The account identities matched privately; no identifiers, IAM grants or Search Console ownership changes were made. Google Console actions/results will be recorded after they occur.


Verification ran on Windows with Node.js 24, npm, a local Wrangler Worker and isolated D1 test databases. Tests used dummy data.

## Approved bilingual Terms — local and production verification complete

The owner approved the previously drafted English/Hindi Terms for the existing `policy-1` section and confirmed guest-link view/cancellation and published clinic contacts. Copy is centralized in `shared/terms.ts`; four readable subsections and same-language underlined Privacy Policy links are rendered by the shared public page. Existing Privacy Policy, other legal sections, section IDs and consent version are unchanged. A read-only adapter replaces only known old one-line/draft Terms per language; custom Terms remain intact and no SQL write is issued. The initial local implementation performed no live save or deployment; the subsequently approved rollout is recorded below. OAuth/docs changes already pending from the previous review were preserved.

Fresh verification passed: typecheck, 26 unit tests, production build, gateway integration and all 52 Chromium browser tests. The four new Terms cases covered English/Hindi at 360 and 1366 px, full approved text/subheadings, unchanged Privacy Policy, bootstrap content, exact same-language links and anchor navigation, zero scoped axe violations and no horizontal overflow. Unit tests verified preservation of other legal content/consent version/revision, read-only SQL usage, custom-language preservation, idempotence and length validation. Local desktop/mobile previews were visually reviewed. After the final Terms-only underline/class adjustment, the frontend rebuild and all four targeted Terms browser cases passed, including the visible underline assertion. All runtime testing used isolated synthetic data, not the clinic database.

See [approved Terms implementation and approval boundaries](TERMS_OF_USE.md). The owner subsequently authorized commit/push/deployment and only the checked Branding URL save after live verification. Database writes, scope changes, Publish and verification submission remain excluded. Record actual live outcomes separately from the local tests.

## Release verification: service editor and confirmation

Application source `b0e01ea` was pushed and deployed with backend version `3318c0ae-d717-48a2-9847-008f92ac6181` and first Pages rollout `c4addeca-6b57-4850-810d-8778f8ea8a7b`. Fresh local typecheck, 24 unit tests, 48 browser tests, build, gateway and dependency audit passed (zero reported production dependency advisories). Read-only live checks matched all nine JS/CSS bundles, including Dashboard/private chunks, to the tested build. All 14 public sitemap URLs returned 200 without noindex; private routes retained noindex/no-store and protected unauthenticated APIs returned 403. Record comparisons confirmed unchanged users, appointments, content, migrations, recovery and push subscriptions. Runtime bindings/secret names and disabled automatic deployments were preserved. No live booking, doctor content write, notification subscription change, login retest or indexing request was submitted. Flow tests are isolated automated evidence; existing owner device/auth checks remain user evidence. GitHub CI is tracked separately for each pushed commit. Documentation-only follow-up commits do not alter the application bundles.

## Signed-in booking confirmation — released 19 December 2026

Signed-in confirmation now uses a separate English/Hindi message directing patients to Appointment History, without guest private-link wording. The history button opens the existing localized `portal#history` section. A read-only device/account notification check shows either the quick-updates CTA to `portal#notifications`, a confirmed enabled-state message, or an unknown-state message with a settings-review link if lookup fails. No route, booking API, appointment record format, subscription mutation or permission prompt is added. The existing Account notification controls remain unchanged. Guest confirmation copy, private-link field/copy/open actions and access flow remain unchanged.

Verification passed: TypeScript, 24 unit tests, production build, gateway integration and all 48 Chromium browser tests. Thirteen new confirmation checks cover signed-in enabled/disabled states and guest flows in English/Hindi at 360 and 1366 px, history ownership/section focus, notification-section navigation, no horizontal overflow, no automatic permission/subscription call, permission without a saved subscription, and failed status lookup without a false enabled claim. Existing booking, delivery, authentication, service editing and two-profile regressions passed in the same isolated suite. Tests use synthetic local data and mocked browser push interfaces; they do not constitute production or physical-device retests. Those tests did not deploy or change production data. The owner subsequently authorized pushing and deploying this confirmation change together with the service Add-button fix.

Changed for this confirmation task: `frontend/src/private.tsx`, `frontend/src/patient-notifications.tsx`, `frontend/src/words.ts`, `tests/e2e/booking-confirmation.spec.ts`, this report, `docs/PATIENT_USER_GUIDE.md` and `docs/PUSH_NOTIFICATIONS.md`.

## Service Add-button correction — released 19 December 2026

Root cause: every category Add button compared the global service count with 12, already reached by the default Men/Women/Couples catalog. The fix applies one shared limit of 12 per category (36 total), blocks another draft in a category until its existing entries are valid, and validates trimmed English/Hindi titles and short descriptions on both client and server. Detailed descriptions remain optional. Existing incomplete records remain readable; the fix does not delete or replace any existing service.

Verification passed: typecheck, 24 unit tests, production build, gateway integration and all 35 Chromium browser tests. The doctor workflow includes six add/save cases (three categories × two editor languages): Add enabled with the initial twelve total services; empty/whitespace required fields rejected without a browser API write; translated inline errors; Add re-enabled after valid fields; successful save with optional details empty; stored bilingual values and unchanged existing services; direct invalid server write rejected with HTTP 400; and the new service visible on homepage and Services. Each isolated case restores its fixture. Unit tests also cover per-category limits, overlength values and legacy-read compatibility. No production data, credentials or deployment settings were changed during that local verification. This correction is included in the subsequent owner-approved push/deployment.

## Categorized services and local Demo notice — released 19 December 2026

TypeScript, all 21 unit tests, the Vite production build, the Pages gateway integration test and all 35 Chromium browser tests passed. The build retained its existing non-fatal third-party Zod annotation warnings. New compatibility tests preserve legacy Men titles/descriptions and unrelated clinic settings, reject invalid categories and ensure saved edits/removals are not reseeded.

The bilingual service tests checked homepage and Services at 320, 768 and 1366 px: Men selected by default; all three categories with four initial cards each; active states, panel labels, Arrow/Home/End keyboard navigation, sticky tabs below the header, booking links and no horizontal overflow. Dark/high-contrast catalog axe checks reported zero violations. Local Hindi mobile and English desktop screenshots were visually reviewed. These are browser viewport checks, not physical-device certification.

The isolated doctor workflow edited English/Hindi summaries in Men, Women and Couples through Website Content, saved successfully, confirmed the returned stored content and checked the same text on both homepage and Services in both languages. Existing appointment, authorization, contact, notification and two-doctor-profile workflow checks passed. No real clinic database, credentials or production records were changed.

The existing D1 content JSON stores the category; no SQL schema migration is required. Legacy content is adapted on read and persisted through the next authorized editor save. Suggested topics and the Why Choose copy remain editable for clinic review. The owner subsequently approved this release for push/deployment; earlier local verification did not deploy. See [catalog behavior and review list](SERVICE_CATEGORIES.md).

The local-only Demo suppression was additionally verified on the running local site in English and Hindi for home, Clinic Hours and booking (six page checks after client rendering). The production-origin gateway test explicitly asserts that both original default notices remain intact without local mode. Typecheck and that integration test passed. The database and notice defaults were not changed.

## Release verification — application source 9313367

Fresh release checks again passed typecheck, 21 unit tests, 35 Chromium browser tests, production build and gateway integration. Production dependency audit reported zero advisories. The approved source was pushed and deployed to the existing private backend (version `770d5c8e-0586-4c7f-abe3-8ca159dc56bc`) and Pages gateway (first feature rollout `c5b6da1d-009c-4e26-9104-e2bdae592837`).

Read-only live Chromium checks passed English/Hindi homepage and Services at 360, 768 and 1366 px: Men selected initially, four cards in each category, correct booking-link destinations and no horizontal overflow. Live assets match the local build. All 14 public sitemap URLs returned 200 without noindex; private routes retained noindex/no-store and unauthenticated protected APIs returned 403. Worker booking/indexing settings remain yes, local mode is unset, the D1 and secret bindings remain present and automatic deployments remain off. Before/after private hashes matched for user, appointment, content, migration and recovery records; no private values were logged. No production booking, account login retest, notification submission or indexing request was performed. Existing user-verified flows remain user evidence. GitHub CI is a separate check; its final status should be read from the workflow for the release commit rather than inferred from local checks.

## Latest owner manual verification — 18 December 2026

The owner explicitly reports the following **Complete**: live appointment booking and Turnstile-protected submission; both doctor profiles/photos/experience/specialization; privacy identity/contact, retention duration and under-18 policy; backup/recovery including off-device backup and recovery-key restoration; Android/PWA installation, offline behavior and the device checks the owner completed, including Android push delivery; and current Cloudflare usage/billing. These are owner manual confirmations, not new independent Codex tests. No unspecified iOS, browser-version or closed-tab scenario is implied, and no legal compliance certification is asserted. No application, production data, settings or deployment changes were made to record this update.

## Consolidated local handover verification — 18 December 2026

Fresh local checks passed: TypeScript; 19/19 unit tests; Vite production build; 1/1 Pages gateway integration test; and 34/34 Playwright Chromium tests (approximately three minutes). Browser tests used isolated test data and covered bilingual patient push success/failure, toasts, OAuth rejection cases, responsive headers/drawers and the authorized appointment workflow. They did not repeat real-device production confirmations or write production data. The build emitted non-fatal third-party Zod annotation warnings. Production dependency audit reported zero known vulnerabilities.

All 13 changed/new Markdown documents passed local link and credential-pattern checks; git diff whitespace checks passed. Application source, migration, package and lock files were unchanged. The local operations/privacy drafts are not published policies. Google processing remains unresolved. Private secret recovery and the owner's Android/PWA/offline/device checks are now complete by owner manual verification; additional unreported device scenarios are not claimed.

## Latest released verification — 18 December 2026

Production commit `893d645` passed GitHub Verify, including type checking, unit tests, frontend build, the expanded Pages gateway integration test and Chromium browser tests. Its predecessor `4780693` released the header, translation-cache and patient notification/toast changes. The latest local recorded suite includes 19 unit tests and 34 browser tests. Older counts below describe earlier runs.

The owner confirmed live doctor password/TOTP login, first/returning Google Sign-In, Windows/Android push delivery and link navigation, and successful notification enabling in the installed Android patient app after deployment. Booking/Turnstile production checks were reported complete earlier; these were not repeated during documentation work. Such confirmations are manual evidence, distinct from automated fixtures.

The indexing release's live checks found the verification tag and matching canonicals on all 14 public URLs with indexing allowed, while both languages of private routes retained noindex/no-store and protected redirects. The sitemap contains only the 14 public URLs. Unauthenticated doctor API access returned 403. Search Console ownership is confirmed. Sitemap processing still says Couldn't fetch despite successful live fetch; homepage indexing requests remain pending after Google's daily quota message. No indexed-page count is confirmed.

A fresh encrypted production snapshot was restored into isolated local SQLite using the exported D1 schema. All exported rows/schema, integrity, foreign keys, TOTP recovery and overlap protection passed; temporary plaintext was removed. Production was not written. The owner confirmed an off-device encrypted copy. The latest owner instruction confirms backup/recovery, off-device backup and recovery-key restoration complete by manual verification. Codex did not independently repeat that private restoration.

See [current deployment status and unresolved work](DEPLOYMENT_STATUS.md). This documentation update did not perform a new production deployment, booking, cloud billing inspection or database write.

## Patient notifications and transient messages — 2026-12-18

The production build and TypeScript checks passed. All 19 unit tests, all 34 Chromium browser tests and the Pages production-origin gateway integration test passed. Tests used an isolated Worker, D1 database, generated test VAPID keys and a simulated push provider. No production writes or deployment ran.

Twelve patient-notification browser checks cover confirmed D1 registration and removal, denied/dismissed permission, native push transport failure, invalid or mismatched keys, network/server failure, missing configuration, unsupported APIs, service-worker startup timeout, retry after a failed status lookup, existing endpoint preservation and prevention of duplicate registration requests. They also verify translated Hindi and English results, loading before confirmed success, toast close and five-second dismissal, 320–1366px widths, reduced motion and zero axe violations in the tested toast regions across light, dark and high-contrast themes. English and Hindi 360px screenshots were visually reviewed.

The standalone Android-mode check simulates the Android user agent and installed-app display mode. It verifies app-specific blocked-permission guidance and subscription/permission refresh after the app resumes. The full workflow also verifies actual D1 endpoint ownership protection, VAPID-signed encrypted payloads through the test provider, and the existing doctor notification controls after the toast conversion.

The first combined run reached the existing OAuth IP rate limit because the new suite shared its test client address with the authentication suite. The new suite now uses a separate documentation-only client address in the isolated runtime; the production limit remains unchanged. The final full run passed.

At diagnosis, the user reported that browser notifications worked while the installed Android app failed. The generic screenshot did not establish the exact original native/network error. Corrected defects included generic outage text for permission denial, automatic registration of any browser endpoint during Account loading, and stale subscription state after resume. The fix was subsequently deployed, and the owner confirmed installed-app notifications work. This item is complete based on that owner confirmation; physical Android behavior was not independently instrumented by the agent. See [patient subscription behavior and troubleshooting](PUSH_NOTIFICATIONS.md#patient-account-subscription-checks).

| Check | Result |
| --- | --- |
| Local D1 migration | Applied successfully. |
| TypeScript | Passed with no type errors. |
| Vitest | 11 tests passed. |
| Playwright | Header-fix regression run: all 17 tests passed using Chromium. |
| Vite production build | Built successfully. |
| Wrangler deployment dry run | Bundled the Worker and static assets successfully. |
| npm audit | 0 known dependency vulnerabilities at verification time. |
| Backup restoration | Exported a dummy booking, encrypted and decrypted the SQL, verified matching hashes, and restored it into an isolated local D1 database. The booking and both overlap triggers were present. |

## Functional and security coverage

Playwright exercised guest booking in the form, the private guest link, first-time and returning Google patient sign-in, preserved history for previously linked Google accounts, doctor TOTP enrollment and login, recovery codes, appointment history, idempotent retries, concurrent approval, rejection, cancellation, walk-in booking, holiday restrictions, content updates reflected in SSR, CSV formula protection, the calendar’s three views and offline navigation.

Negative checks covered unrelated origins, patient access to doctor APIs, another patient's cancellation, guest token guessing protection through an unrelated internal ID, one-use doctor code behavior, invalid credentials during TOTP replay, revocation of legacy patient sessions during migration, escaped stored content and public sitemap exclusion. Vitest covered time zone and boundaries, clinic schema validation, cancellation cutoff, password hashing, TOTP and CSV escaping.

## Google OAuth verification

Playwright used an isolated Workers runtime and D1 database. A test-only provider fixture exchanged authorization codes, checked the PKCE verifier, and supplied signed ID tokens. The Worker verified the signatures and claims through the production verification path. The tests covered the English desktop and Hindi mobile sign-in UI, first login, returning by Google subject after an email change, logout, wrong state, missing browser cookie, replay, invalid issuer or audience, wrong nonce, expiry, an unverified email claim, and an invalid signature.

The tests confirmed that retiring account linking cancels pending linking requests, retains normal OAuth requests, and preserves historical appointments for Google accounts already connected to a patient record. They also confirmed that an email match alone does not grant access to a legacy account. Both languages expose Google as the only patient sign-in option. The doctor routes remain outside the sitemap and send noindex headers, the dashboard and APIs require a doctor session, and setup closes after successful enrollment. A live Google login requires the Cloud Console configuration and credentials from [Google Sign-In setup](GOOGLE_SIGN_IN.md).

## Web Push verification

Windows Brave live testing found the browser push transport disabled despite site permission being Allowed. Enabling **Use Google services for push messaging** and relaunching produced a real D1 subscription (API 200), an accepted encrypted test delivery (provider 201), browser receipt, and a service-worker notification with the expected generic title, body and dashboard URL. Pre/post hashes confirmed preservation of `.dev.vars`, users including doctor credentials/TOTP, appointments and clinic content. New regression checks exercise the native AbortError and translated recovery guidance before any registration API request, followed by successful enable in English and Hindi.

The earlier 1366 px enlarged-text navigation overflow is resolved by allowing the header groups to wrap and keeping the action group aligned to the right. A dedicated regression test checks English and Hindi at normal, large and largest text sizes across 320, 390, 768, 901, 1024, 1280, 1366 and 1920 px. It verifies readable login labels, 44 px touch targets, no horizontal page overflow and the mobile menu. The full 17-test browser suite, TypeScript, 11 unit tests and production build passed.

The Workers/D1 workflow verified guest and authenticated appointment triggers, multiple doctor endpoints, duplicate suppression during booking retries, subscription ownership and removal, unauthorized access, and rejection of unsupported endpoint hosts. Its test push provider verified actual VAPID signatures and decrypted aes128gcm payloads. HTTP 410 removed expired subscriptions; HTTP 503 did not interrupt booking. Both accepted and declined patient alerts were verified, including Hindi payloads. English and Hindi dashboard controls covered permission request, denied permission, enable, disable, test results, and mobile and desktop overflow checks. A signed-out appointment deep link survived password and TOTP authentication and opened only its authorized request.

Service-worker unit tests verified localized notification text, icons, safe click navigation and rejection of external targets in an isolated worker context. These tests simulate permission and provider interfaces. Owner confirmations cover Windows/Android delivery and link navigation, including the installed Android patient app after the fix. The latest owner confirmation also completes Android/PWA installation, offline behavior and the device checks they performed. Exact versions and any additional unreported closed-tab/iOS scenarios remain unspecified, rather than being inferred from that confirmation. See [Push setup and live-device checklist](PUSH_NOTIFICATIONS.md).

## Contact page verification

The doctor workflow saved both contact numbers through **Website content**, checked persistence in D1, and verified the public HTML and contact metadata. Tests covered international number validation in English and Hindi, clearing a number to hide its card, the Clinic Hours link, and the two-column desktop and stacked mobile layouts. They compared the homepage and Contact page styles, labels, and link targets at both viewport sizes and verified that both pages reflect saved edits. Keyboard activation and intercepted navigation verified the `tel:` and `wa.me` destinations using reserved fictional numbers. The Contact page passed axe checks at 320 px with enlarged text and high contrast, which also carried over to the homepage section.

## Responsive and accessibility coverage

The doctor workflow loaded a legacy single profile into the first slot, edited both profiles independently through the dashboard, rejected a third profile, and checked the saved names, photos and details on the homepage and Our Doctors page in both languages at mobile and desktop widths. Both profiles use the common booking link.

The homepage and Services page displayed the same four translated services at 390 px and 1366 px. The tests verified the one- and two-column layouts, consistent desktop card heights, localized catalog metadata, and booking links that contain only the standard booking path. The doctor workflow edited a seeded description and verified the updated public HTML. The service migration was also applied to an empty local database and to a saved demo catalog in the isolated test Worker.

Playwright checked English and Hindi home pages and the booking entry at 320 × 568, 360 × 800, 390 × 844, 768 × 1024, 1024 × 768, 1366 × 768 and 1920 × 1080. It checked the doctor appointments view at 390 × 844. Edge, Firefox and WebKit on Windows passed smoke checks for the English and Hindi mobile home, booking and theme controls. These runs cover the WebKit engine on Windows. Safari on Apple hardware remains a launch check.

Automated axe analysis reported zero violations for the tested English homepage. Browser checks covered keyboard skip navigation, text size, light, dark and high-contrast themes, and guided-tour controls. The booking test verified the tour targets on all three steps before completing a guest request. Migration 0006 updated the saved default bilingual help FAQ while preserving custom FAQ text and clinic settings. Android/PWA installation, offline behavior and Android push/device checks are now complete by the latest owner manual verification. Platform capability guidance still applies to additional devices; this does not claim a new Codex hardware test.

## Lighthouse

Lighthouse 13.9.0 audited the English homepage on Windows against the production build served by local Wrangler. The isolated audit server had a matching `PUBLIC_ORIGIN` and `INDEX_PUBLIC=yes` to exercise public indexing configuration. The main development environment keeps indexing disabled.

| Preset | Performance | Accessibility | Best practices | SEO | Largest contentful paint | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 100 | 2.0 s | 120 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.4 s | 10 ms |

These are local measurements for one page. Repeat them after adding verified content and deploying to the target Worker. The hosted CPU budget, production Turnstile flow, real-device Web Push and Google indexing were outside the local verification environment.

## Screenshots

- Home [desktop](../screenshots/home-desktop.png) and [mobile](../screenshots/home-mobile.png)
- Booking [desktop](../screenshots/booking-desktop.png) and [mobile](../screenshots/booking-mobile.png)
- Doctor portal [desktop](../screenshots/doctor-desktop.png) and [mobile](../screenshots/doctor-mobile.png)


## Terms production release — 19 December 2026

Application source `2ffa66a98dd5771151db53d4fbb1a35f2faec6da` was committed/pushed and deployed to the existing private Worker (version `8ed341a1-dd05-43f9-b2ea-07a70bc8c69b`) and Pages gateway (deployment `1469654d-7a86-4294-be39-650872a800ec`).

Fresh release checks passed typecheck, 26 unit tests, build, gateway integration and all 52 browser tests (3.3 minutes). The full suite was repeated after the final link styling; no code change followed. GitHub Verify run 15 for `2ffa66a` also completed successfully, confirmed through the GitHub connector; this is separate from the local results.

Read-only live Chromium checks passed for English/Hindi Terms at 360 and 1366 px: HTTP 200, complete approved text, four subsections, same-language Privacy Policy links/anchor navigation and no horizontal overflow. The Privacy Policy matched its pre-release live baseline exactly. Both doctor-login language routes retain noindex. Before/after hashes matched for users, appointments, content, migration history, recovery and push subscriptions; runtime bindings and ten secret-binding names were preserved. Automatic Pages production deployments remain disabled; booking/indexing remain enabled and local mode unset. No production booking, patient login, content save or SQL write was performed.

Only the approved Homepage (`https://intimacare-clinic.pages.dev/en`), Privacy (`https://intimacare-clinic.pages.dev/en/privacy`) and Terms (`https://intimacare-clinic.pages.dev/en/privacy#policy-1`) URLs were saved in Google Auth Platform Branding after live verification. Google displayed “Branding changes saved!”; reopening Branding showed all three persisted values and a disabled Save button. This confirms configuration acceptance, not legal approval or verified/published branding. Audience remains External / Testing; Publish app is now enabled. Verification Center says verification is not required because the app is in Testing. No Publish, Verify Branding, review submission, scope/client/credential/callback change was performed. Exact post-publication requirements have not been exposed or bypassed.

## Fresh privacy-release checks

Typecheck, 28 unit tests, production frontend build, gateway integration and all 56 Chromium browser tests passed (final full run: 3.5 minutes). Four new disclosure cases cover English/Hindi at 360 and 1366 px, complete text, preserved existing policy, Contact-page links, no horizontal overflow and zero scoped axe violations. An earlier run had four Terms-test selector failures because the Privacy section now contains multiple headings; the selector was scoped to h2 and the final full suite passed. Unit tests verify append-only/idempotent policy adaptation, existing legal content and consent version preservation, schema limits and SELECT-only database access. These are isolated tests, not production bookings or physical-device retests.

## Production privacy rollout — 19 December 2026

Source `cc9acfd934b0eca3f7b60c8c68ec20ad6c9a597f` was pushed to GitHub main and deployed to private Worker version `a0bbbd25-4dc3-49b1-9c81-b3dfc5cfd5f1` and Pages deployment `ac7ba569-9622-4f90-a87b-4e7763b9335f`. Live English/Hindi Privacy sections at 360/1366 px returned 200 and matched the complete approved disclosure appended to the previous live policy. Existing Terms/other legal sections and consent version matched the pre-release baseline; Contact links navigated to the same-language existing page with no overflow. Public home pages remained indexable and doctor-login pages noindex. Before/after production hashes matched for users, appointments, content, migrations, recovery and push subscriptions; runtime bindings/ten secret names and disabled automatic Pages deployment were preserved. No schema migration, booking, login retest or production content/data save was submitted.

The existing approved 192px clinic icon was uploaded and saved in Branding; Google confirmed “Branding changes saved!” and showed Current App logo. Homepage, Privacy and anchored Terms URLs remained correct. Project Owner and Search Console verified-owner identity association were confirmed read-only. Only the existing three basic identity scope declarations were saved. Branding evaluation/result is recorded separately when actually observed; uploading/saving is not verification approval.

Google automated evaluation was submitted but returned an ownership issue. Final manual-review submission remains paused at the mandatory all-requirements compliance acknowledgement; no branding approval/publication is claimed. GitHub Verify run 17 for application source cc9acfd succeeded. No further application code changed after the final passing suite.

## Final Google submission — 19 December 2026

Following the owner’s personal completion of the acknowledgements, Submit for verification was executed. Google confirmed the Trust and Safety team received the form, branding is under review and homepage requirements are being reviewed. Publish branding was not enabled. No application code or production deployment changed; the prior typecheck/28-unit/56-browser/build/gateway and application GitHub CI results remain historical release evidence, not freshly rerun tests. No new record, credential or scope changes occurred.
