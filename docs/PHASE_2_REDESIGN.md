# IntimaYucare Phase 2 — design and release notes

## Approved design

The owner selected Logo B (Monogram) and approved the current [Figma design](https://www.figma.com/design/OsDV0eycLS94EPWeCQpaD7). It includes public, patient and doctor concepts, reusable component specimens, a deep teal / warm ivory palette, Hindi/mobile examples and responsive navigation. Figma Starter MCP limits prevented a final design-context export; the exact approved Logo B was exported from the browser and the original approved hero artwork was downloaded from Figma. Implementation also uses the previously inspected frame previews and the existing application components.

## Implementation scope

The existing React/Hono application and its routes, bilingual dictionary, dynamic clinic content, role-specific authentication, booking workflow, appointment status actions, notification delivery, service worker, accessibility controls and dashboard editors are retained. The redesign updates public branding, typography, tokens, shared cards/forms/buttons, responsive header, homepage order and hero, patient history and notifications presentation, doctor dashboard styling, legal readability, PWA icons and search metadata. Clinic-specific information remains dynamic.

Legacy stored public-facing brand text is adapted on read, including the existing Google Sign-In disclosure before duplicate detection. This avoids a production data migration or reset and keeps the policy commitments, doctor profiles, services, schedule, appointments and accounts intact. Internal cookie names, local storage keys, cache namespace (with a new cache version), D1 identifiers, API identifiers, Pages and Worker resource names, and historical reports retain their original names for compatibility. Historical migration and backup identifiers remain intact.

## Production checkpoint and release boundary

Phase 1 tag: `phase-1-intimayucare-domain-migration-complete` at `698cf92`. Last production application commit: `00ec960`. Existing Pages deployment: `e65b49d6-2a07-4155-af36-542abedc4c0d`; Worker version: `b33b23b0-fdd4-4be1-94af-cc973741aa5c`. The approved design is implemented on `phase-2-intimayucare-redesign`. Owner explicitly approved the final merge, documentation migration and production deployment on 28 December 2026. Actual deployment receipt follows after smoke verification.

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
