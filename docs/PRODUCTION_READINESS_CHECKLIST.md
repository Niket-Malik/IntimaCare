# IntimaYucare release readiness

See [current deployment status](DEPLOYMENT_STATUS.md) and [Phase 2 evidence](PHASE_2_REDESIGN.md).

- [x] Phase 1 checkpoint preserved; custom domain, DNS and HTTPS confirmed earlier.
- [x] Approved Logo B and bilingual Phase 2 design implemented; local typecheck, 35 unit tests, 62 browser cases, 120 responsive route checks, build/gateway and GitHub CI run 29 passed.
- [x] D1 UUID and seven applied migrations verified; no new migration needed.
- [x] Existing infrastructure and rollback targets verified before release.
- [x] Search Console Domain property and sitemap processed; 14 public URLs discovered. Owner confirmed `/en` indexed.
- [x] Phase 2 deployed to existing Pages and private Worker; essential public smoke and protected redirect checks passed. [Release receipt](PHASE_2_REDESIGN.md).
- [ ] Owner: patient Google login on redesigned production site.
- [ ] Owner: doctor password + TOTP on redesigned production site.
- [ ] Owner: Android and iPhone PWA notification re-enablement and delivery tests.
- [ ] Owner: restore verified doctor profile photos through Website Content.
- [ ] Owner: final SEO verification and Google Branding review result if needed.

Earlier user-verified booking, Turnstile, privacy decisions, backup/recovery, devices, and billing remain recorded historical evidence. No new live booking or login test was authorized during release. Fresh account-wide billing, independent recovery verification of the current archive and remaining index status are unverified. No backup rotation or automatic cleanup is enabled; they remain outside this release. A deployment failure requires the [rollback procedure](DEPLOYMENT_GUIDE.md).
