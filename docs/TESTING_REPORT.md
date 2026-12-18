# Testing report

Verification ran on Windows with Node.js 24, npm, a local Wrangler Worker and isolated D1 test databases. Tests used dummy data.

## Patient notifications and transient messages — 2026-12-18

The production build and TypeScript checks passed. All 19 unit tests, all 34 Chromium browser tests and the Pages production-origin gateway integration test passed. Tests used an isolated Worker, D1 database, generated test VAPID keys and a simulated push provider. No production writes or deployment ran.

Twelve patient-notification browser checks cover confirmed D1 registration and removal, denied/dismissed permission, native push transport failure, invalid or mismatched keys, network/server failure, missing configuration, unsupported APIs, service-worker startup timeout, retry after a failed status lookup, existing endpoint preservation and prevention of duplicate registration requests. They also verify translated Hindi and English results, loading before confirmed success, toast close and five-second dismissal, 320–1366px widths, reduced motion and zero axe violations in the tested toast regions across light, dark and high-contrast themes. English and Hindi 360px screenshots were visually reviewed.

The standalone Android-mode check simulates the Android user agent and installed-app display mode. It verifies app-specific blocked-permission guidance and subscription/permission refresh after the app resumes. The full workflow also verifies actual D1 endpoint ownership protection, VAPID-signed encrypted payloads through the test provider, and the existing doctor notification controls after the toast conversion.

The first combined run reached the existing OAuth IP rate limit because the new suite shared its test client address with the authentication suite. The new suite now uses a separate documentation-only client address in the isolated runtime; the production limit remains unchanged. The final full run passed.

The user confirmed that browser notifications work and the error occurs only in the installed Android app. Physical Android/PWA subscription, OS delivery and the original device's network error have not been independently reproduced in this session. A screenshot cannot establish that original cause. The verified defects were generic outage text for permission denial, automatic registration of any browser endpoint during Account loading, and stale state after a suspended app resumes. See [patient subscription behavior and troubleshooting](PUSH_NOTIFICATIONS.md#patient-account-subscription-checks). A production release and physical installed-app retest remain pending approval.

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

Service-worker unit tests verified localized notification text, icons, safe click navigation and rejection of external targets in an isolated worker context. These tests simulate the browser permission and push provider interfaces. They do not demonstrate physical OS display or closed-tab delivery. Real Windows Chrome/Edge, Android and iOS home-screen delivery remain manual checks with configured VAPID secrets. See [Push setup and live-device checklist](PUSH_NOTIFICATIONS.md).

## Contact page verification

The doctor workflow saved both contact numbers through **Website content**, checked persistence in D1, and verified the public HTML and contact metadata. Tests covered international number validation in English and Hindi, clearing a number to hide its card, the Clinic Hours link, and the two-column desktop and stacked mobile layouts. They compared the homepage and Contact page styles, labels, and link targets at both viewport sizes and verified that both pages reflect saved edits. Keyboard activation and intercepted navigation verified the `tel:` and `wa.me` destinations using reserved fictional numbers. The Contact page passed axe checks at 320 px with enlarged text and high contrast, which also carried over to the homepage section.

## Responsive and accessibility coverage

The doctor workflow loaded a legacy single profile into the first slot, edited both profiles independently through the dashboard, rejected a third profile, and checked the saved names, photos and details on the homepage and Our Doctors page in both languages at mobile and desktop widths. Both profiles use the common booking link.

The homepage and Services page displayed the same four translated services at 390 px and 1366 px. The tests verified the one- and two-column layouts, consistent desktop card heights, localized catalog metadata, and booking links that contain only the standard booking path. The doctor workflow edited a seeded description and verified the updated public HTML. The service migration was also applied to an empty local database and to a saved demo catalog in the isolated test Worker.

Playwright checked English and Hindi home pages and the booking entry at 320 × 568, 360 × 800, 390 × 844, 768 × 1024, 1024 × 768, 1366 × 768 and 1920 × 1080. It checked the doctor appointments view at 390 × 844. Edge, Firefox and WebKit on Windows passed smoke checks for the English and Hindi mobile home, booking and theme controls. These runs cover the WebKit engine on Windows. Safari on Apple hardware remains a launch check.

Automated axe analysis reported zero violations for the tested English homepage. Browser checks covered keyboard skip navigation, text size, light, dark and high-contrast themes, and guided-tour controls. The booking test verified the tour targets on all three steps before completing a guest request. Migration 0006 updated the saved default bilingual help FAQ while preserving custom FAQ text and clinic settings. Real-device installation and push delivery depend on platform capabilities and remain launch checks.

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

