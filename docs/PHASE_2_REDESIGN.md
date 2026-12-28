# IntimaYucare Phase 2 — design and release notes

## Approved design

The owner selected Logo B (Monogram) and approved the current [Figma design](https://www.figma.com/design/OsDV0eycLS94EPWeCQpaD7). It includes public, patient and doctor concepts, reusable component specimens, a deep teal / warm ivory palette, Hindi/mobile examples and responsive navigation. Figma Starter MCP limits prevented a final design-context export; the exact approved Logo B was exported from the browser and the original approved hero artwork was downloaded from Figma. Implementation also uses the previously inspected frame previews and the existing application components.

## Implementation scope

The existing React/Hono application and its routes, bilingual dictionary, dynamic clinic content, role-specific authentication, booking workflow, appointment status actions, notification delivery, service worker, accessibility controls and dashboard editors are retained. The redesign updates public branding, typography, tokens, shared cards/forms/buttons, responsive header, homepage order and hero, patient history and notifications presentation, doctor dashboard styling, legal readability, PWA icons and search metadata. Clinic-specific information remains dynamic.

Legacy stored public-facing brand text is adapted on read, including the existing Google Sign-In disclosure before duplicate detection. This avoids a production data migration or reset and keeps the policy commitments, doctor profiles, services, schedule, appointments and accounts intact. Internal cookie names, local storage keys, cache namespace (with a new cache version), D1 identifiers, API identifiers, Pages and Worker resource names, and historical reports retain their original names for compatibility. Historical migration and backup identifiers remain intact.

## Production checkpoint and release boundary

Phase 1 tag: `phase-1-intimayucare-domain-migration-complete` at `698cf92`. Last production application commit: `00ec960`. Existing Pages deployment: `e65b49d6-2a07-4155-af36-542abedc4c0d`; Worker version: `b33b23b0-fdd4-4be1-94af-cc973741aa5c`. The approved design is implemented on `phase-2-intimayucare-redesign`. Owner explicitly approved the final merge, documentation migration and production deployment on 28 December 2026. Production deployment and smoke verification completed; see the receipt below.

Production domain is `https://intimayucare.com`. Current sitemap ownership and initial submission were verified previously; Google reported 14 discovered URLs. Owner confirmed the English homepage indexed. Final SEO review, any OAuth consent-screen branding follow-up, real patient Google login, doctor password/TOTP, Android/iPhone PWA push and doctor photo restoration are deferred to the owner; they are untouched in this release. No new OAuth scopes, credentials, production DNS, database records or deployment changes are part of the local redesign.

Recovery: create a separate recovery branch from the Phase 1 tag to restore its source. In case of an approved release rollback, restore the recorded Phase 1 Pages deployment and Worker version together, with current domain and data intact. See [custom domain cutover](CUSTOM_DOMAIN_CUTOVER.md).

## Local verification — 28 December 2026

- Production Vite build passed. TypeScript passed and 35 unit tests passed, including the legacy brand/Google privacy read-time preservation regression.
- Full Playwright suite passed **62/62** after fresh client build and fixes for equal-height responsive header links and narrow populated contact cards. It covers English/Hindi, enlarged-text controls, accessibility checks, guest/authenticated bookings, Google fixture sign-in, doctor password/TOTP, appointment conflict and final-status handling, service/contact/profile editors, notifications and offline behavior. All tests use isolated dummy data.
- Additional local browser sweep: 120 route/viewport combinations (10 public/auth/booking routes × both languages × 360, 390, 768, 1024, 1366, 1920 px) passed HTTP 200, brand text, asset loading and horizontal overflow checks. Header tests also cover 320px and intermediate breakpoint resizing.
- Gateway integration passed after the final stored-content brand normalization, including SSR/security, D1 connectivity, booking and encrypted push. The SVG monogram, icons, manifest, service worker and responsive hero URLs returned 200; the manifest ID remains `/en`.
- Rendered screenshots were reviewed against the approved Figma homepage, bilingual booking form, patient portal and doctor dashboard. Native controls, existing translated labels, dynamic content and keyboard behavior were retained. Physical devices and production login/delivery remain deferred.
- Final doctor/patient workflow rerun passed after the last profile-bio brand-only compatibility change; typecheck, 35 unit tests and gateway integration also passed on that final backend source.

## Release preflight — 28 December 2026

- GitHub CI run 29 confirmed successful for approved source `9c61a49`. Main/tag were verified at `698cf92` before merge. Phase 1 Pages deployment and Worker version remained available; current production branch was `main`. D1 binding UUID matched `wrangler.backend.jsonc`, seven migration entries present; read-only `PRAGMA quick_check` passed, foreign-key violations 0, rows written 0. The existing archive candidate was present and Time Travel information returned a bookmark; no restore was exercised. [Recovery procedure](DEPLOYMENT_GUIDE.md).
- All 30 tracked Markdown documents and two environment examples were reviewed and updated; historical release records are labeled and technical identifiers retained. Internal document links resolved, no new code changes relative to the CI-tested source. Production smoke results follow after the release.

## Production release receipt — 28 December 2026

| Item | Verified reference |
| --- | --- |
| Approved application source | `9c61a491394da3b03c7dbd2ddb5c1eb6610e821c` |
| Merged release commit | `4283249e86277bc21214e42d913b44b36e73005c` (fast-forward main; documentation-only updates after approved application source) |
| Pages production deployment | `3d456e2a-5e95-40e1-89ef-1754295ca238`, branch `main`, source `4283249` |
| Worker active version | `086460dd-6212-476e-b48c-9deb65a43011`, 100% |
| Phase 1 recovery | `698cf923ce358d5d4192babaaed9ac6681a380c3`, tag `phase-1-intimayucare-domain-migration-complete`; Pages `e65b49d6-2a07-4155-af36-542abedc4c0d`, Worker `b33b23b0-fdd4-4be1-94af-cc973741aa5c` remain listed |
| Production URL | `https://intimayucare.com` |

Fresh build and guarded gateway output succeeded; the already passing CI-tested source was reused without rerunning the complete suite. Deployments used existing resources with no migrations, no record modifications, no provider configuration changes. The Worker binding names/types matched the previous active version; `DB` still references the same UUID, PUBLIC_ORIGIN and booking/indexing/gateway vars remained enabled. Preflight read-only D1 integrity checks passed. Secret values were never exported or compared; deployment preserved existing secret bindings. Cloudflare deployment metadata and successful SSR verify connectivity and current source. No paid service activated.

Smoke checks passed: all 14 intended public English/Hindi SSR pages 200, no critical 5xx or public noindex, matching origin links, both homepages display IntimaYucare and original Logo B. Rendered English 1366px/Hindi 390px homepage with loaded logo and hero and no horizontal overflow. Each locale's patient portal and dashboard responded 302 to its correct sign-in route, login/doctor-login/booking pages returned 200 with noindex. No authentication or real booking submitted. HTTPS/HTTP redirect, old hostname 421/noindex, sitemap 200/XML with 14 exact new-origin URLs, robots.txt new sitemap reference, eight local brand/icon/PWA/hero asset requests 200. Not an actual indexing measurement.

Documentation audit covered 30 tracked Markdown files, current environment examples, workflow, config/source references, migrations and ignored local test screenshots. Internal Markdown links resolved. Old-domain references are historical records, project/DNS alias or origin-rejection fixture; no active old-origin configuration. Google Search Console and OAuth Console were not altered. Owner-only login, installed-device notifications and doctor photo restoration remain pending. See [current status](DEPLOYMENT_STATUS.md) and [rollback steps](DEPLOYMENT_GUIDE.md).
- Post-release asset verification identified three stale CDN cache entries (`hero-600.avif`, `hero-1100.avif`, `hero-1100.webp`). A targeted Cloudflare URL purge succeeded. All ten checked hero/brand/icon/manifest/service-worker files then matched the exact local build bytes; the actual rendered desktop English and mobile Hindi hero source also matched the build. No global cache purge or cache configuration change was made. Existing browsers or installed PWAs may need their usual revalidation/reload; physical-device tests remain the owner’s deferred work.
- Final link validation: all 149 internal Markdown links resolved. Twenty-five public reference URLs were fetched without credentials; 24 returned successful HTTP responses, and Brave support returned 403 to the automated request (availability unverified, not established broken). Authenticated dashboards, localhost instructions and historical retired URLs were excluded from external reference probing. Production links were confirmed in the smoke checks.
