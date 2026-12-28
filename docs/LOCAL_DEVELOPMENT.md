# Local development display behavior

These instructions apply to the IntimaYucare local loopback environment only. The sole production origin is `https://intimayucare.com`.

`npm start` builds the frontend and runs Wrangler with `LOCAL_DEV=yes`. Local mode is honored only on `localhost` or `127.0.0.1`; the flag alone does not enable it on a public hostname. Do not configure `LOCAL_DEV` in production.

The default sample-data notice originates in `shared/clinic.ts` in both English and Hindi. It is displayed when the notice is non-empty on the homepage's Clinic Hours section, the dedicated Clinic Hours page and the booking form. Other references to demo data in isolated test fixtures or operational documentation are not public banners.

For explicit loopback development, the server supplies an empty notice in rendered/bootstrap data only when the stored language value exactly matches that default sample-data notice. The source defaults, D1 settings and Website Content editor remain unchanged. Custom notices continue to display. The production renderer retains its configured notice, including the default if present. No global text filtering or database cleanup occurs.

Verification covered all six local English/Hindi home, hours and booking pages after client rendering. TypeScript and the production-origin gateway test passed; that test asserts that both default notices remain intact outside local mode. This behavior ships as an environment-scoped code change and is not a production setting change.

For services, both local defaults and the legacy content adapter use the [shared categorized catalog](SERVICE_CATEGORIES.md). Development defaults are not verified clinic records. Keep using dummy information while testing even though the demo banner is hidden.
