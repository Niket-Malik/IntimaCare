# IntimaYucare production polish and repository identity

## Release scope and recovery

The consolidated branch is `hotfix/intimayucare-production-polish`. Preflight main and origin/main matched `3bb48de`; the prior deployed application is `4283249`, Worker `086460dd-6212-476e-b48c-9deb65a43011`, Pages `3d456e2a-5e95-40e1-89ef-1754295ca238`. Phase 1 tag `phase-1-intimayucare-domain-migration-complete` remains intact. Use those Phase 2 deployment IDs for immediate rollback and the Phase 1 checkpoint for deeper recovery. No D1 restore or import is needed for the hotfix.

## Appointment decisions

The Accept and Decline actions use the same authorized API and the same atomic D1 transaction and audit insert. Acceptance additionally validates the current consultation schedule, including elapsed slots. A 409 can represent an unavailable slot or competing decision. The former dashboard provided no per-request progress and placed some validation errors away from the clicked row. The hotfix adds a per-appointment submission guard, disabled controls, loading label, localized success/error toast and a refresh after confirmed success. A real production failure was not reproduced because testing a real patient appointment was prohibited. The isolated fixture exercises an actual Accept button, state persistence and one patient push delivery. Existing scheduling validation and audit remain intact.

## Push and icon behavior

Current worker templates already use IntimaYucare in both languages. The retired origin can still have its own browser registration and old service worker. Production read-only aggregate inspection found four subscriptions across two accounts, all four lacking origin metadata; both accounts have multiple subscriptions. Zero duplicate event/endpoint pairs were found. Push provider URLs do not establish the browser origin. No uncertain subscription was deleted. New authenticated subscription saves include the server-observed origin inside the existing JSON column. Unique event/endpoint delivery records, atomic delivery claims and removal on provider 404/410 remain in place. Separate browsers legitimately have different endpoints. To stop retired-origin delivery on a known device, revoke the retired site's browser notification permission and remove its installed app or site data; keep current-site subscriptions enabled. The provider may later report an invalid endpoint and the backend removes it. Do not infer an origin from a timestamp or account ID.

Logo B is reused in `/favicon.svg`, `/favicon.ico`, existing 192/512 PNG icons, manifest and Apple touch icon. PNG references use `?v=2` and the service worker uses cache generation 7. The manifest is network-first with an offline cache fallback. Existing app identity `/en` and subscription registration remain compatible. OS-installed icon metadata can update on the browser's own schedule; physical iPhone delivery is unverified. Android delivery was owner-confirmed; automated fixture delivery is separate.

## Public metadata

English and Hindi page-specific descriptions, existing individual titles, canonical and language alternates, Open Graph and Twitter fields use the current public identity. Sitemap remains 14 public URLs on `https://intimayucare.com`; protected URLs remain noindex. The public recrawl candidates are `/en`, `/hi`, `/en/doctor`, `/hi/doctor`, `/en/services`, `/hi/services`, `/en/hours`, `/hi/hours`, `/en/contact`, `/hi/contact`, `/en/faq`, `/hi/faq`, `/en/privacy`, `/hi/privacy`. The English homepage has previously been requested; do not repeat it or resubmit the successful sitemap. Search results may lag page metadata. Contact email uses centered, responsive alignment without shifting phone cards.

## Repository identity and licensing

Existing public repository renamed in GitHub to [Niket-Malik/IntimaYucare](https://github.com/Niket-Malik/IntimaYucare). The original URL continued to resolve to the same HEAD via Git, and the local remote was updated. Repository description, production website link and thirteen relevant topics were saved. Repository history is preserved. The MIT license and original copyright attribution are unchanged; no legal ownership change was authorized. Logo B and hero asset provenance and third-party font/icon attribution are in [assets](ASSETS.md). Current package metadata uses the official brand.

Old-brand references were audited using case-insensitive tracked Git search (98 matching lines before changes). Remaining references belong to the following categories: historical release and old-domain records, existing Cloudflare project/Worker/D1 resource identifiers, session and preference keys, backup format/key names, build guard/test environment names, retired origin rejection and legacy-brand normalization tests, and original MIT attribution. These identifiers preserve deployed compatibility and historical evidence. Do not rename them mechanically.

## External and deferred work

Google Auth Platform branding and OAuth client display name must be independently verified in the authorized console; a changed consent logo/name may trigger renewed review. Preserve client ID, secret, scopes, exact production URLs and publishing state. Doctor photos, physical iPhone push, remaining public URL Search Console verification and final Hindi homepage indexing remain deferred. No real appointment, production sign-in or uncontrolled real notification was tested.

## Local release checks

TypeScript and production Vite build passed. Targeted Vitest: 18 passed (four files). Playwright: seven passed, including actual isolated dashboard Accept, push delivery and deduplication, centered email in English/Hindi on desktop and mobile, and six search appearance viewport cases. Production-origin gateway simulation passed, including new favicon routes, manifest, OAuth compatibility, protected routes and encrypted push. No live patient/appointment data was used in tests.
