# Migration guide

## Existing custom domain and optional future migration

IntimaYucare already uses `https://intimayucare.com` on Cloudflare Pages with a private Worker and existing D1. [Phase 1 cutover evidence](CUSTOM_DOMAIN_CUTOVER.md). For a future separately approved domain migration, attach the verified hostname to the existing Pages project, check DNS/TLS, update both `PUBLIC_ORIGIN` configurations, OAuth authorized origin/callback, Turnstile and Search Console. Preserve path privacy and origin-scoped sessions/push behavior. Do not attach a second domain to the existing production app without approval.

A plan upgrade can keep the same code and database. Review request, CPU and storage costs and configure applicable budget protections before selecting a paid plan.

## Alternative hosting and database

1. Freeze writes for cutover and create an encrypted D1 export. Restore it into an isolated test environment and check counts, timestamp handling, and sample lifecycle operations.
2. React, Vite, the bilingual content model and schedule functions are portable. Adapt Hono's server entry to the new runtime and replace the Workers asset binding and request lifecycle integration. Pass configuration via environment variables.
3. For PostgreSQL, translate migrations and replace the D1 query and transaction adapter. Keep the existing IDs, guest digests and consent versions. Translate the overlap triggers to a database-enforced exclusion constraint or equivalent serializable transaction. Run a parallel-approval test.
4. Transfer the doctor password pepper and TOTP wrapping key securely. Preserve patient Google subjects and configure the correct Google OAuth callback and secrets. Verify the new runtime supports the same password and TOTP algorithms. Revoke sessions during the cutover and decide whether to rotate VAPID and re-enroll clients.
5. Verify headers, cookies, Turnstile, booking and cancellation, private links, localization, scheduled backups, sitemap, canonicals, Search Console and directory listings. Keep the old database read-only until rollback is retired.
