# Approved public indexing release

Prepared on 18 December 2026 for `https://intimacare-clinic.pages.dev/`.
The owner subsequently approved publication of the retrieved verification tag for the currently signed-in Google account, enabling public indexing, and pushing/deploying the reviewed changes. This document records that release procedure; it does not authorize any later deployment or account change.

## Verified pre-release state

- The signed-in Google account cannot access the exact URL-prefix property. Google showed "Oops, you don't have access to this property" and offered ownership verification. This does not establish whether another account owns a property for this website.
- The URL-prefix verification setup is open in Brave. Google's HTML meta-tag value was retrieved for the current signed-in account. Ownership verification has not succeeded, and the final Verify button has not been clicked.
- The existing backend supports `GOOGLE_VERIFICATION`, placing its value in the head of public pages. No HTML verification tag is currently present on the live public pages.
- All 14 public URLs returned HTTP 200, their matching canonical URLs, and noindex headers. They remain excluded from indexing while `INDEX_PUBLIC=no`.
- The live sitemap returned HTTP 200 and exactly 14 public URLs across English and Hindi. It contains no login, setup, dashboard, patient account, guest-link or booking URLs. `robots.txt` references the correct sitemap.
- Both language versions of doctor login, setup, dashboard, patient account, patient login, guest access and booking return noindex. Private pages retain their existing authentication and cache protections.

## Prepared local artifacts

- `.wrangler/pending-google-verification.txt`: the retrieved verification value, kept outside Git tracking. This value is intended to become a public HTML verification tag; it is not an OAuth credential.
- `.wrangler/public-indexing.patch`: the approved patch has been applied, changing `wrangler.backend.jsonc` from `INDEX_PUBLIC=no` to `yes` and updating the integration test's production-setting guard to match the approved release.
- `tests/gateway/production.test.mjs`: added isolated checks for all 14 public pages with indexing enabled and a dummy verification tag, plus continued noindex/no-store on private routes. Tests never use the real verification value or production D1 data.

Pre-approval validation passed: the proposed patch applied cleanly, both pending artifact paths were Git-ignored, TypeScript passed, and the expanded production-origin gateway integration test passed. That preparation did not change Cloudflare settings or deploy anything. The approved release is validated again before publication.

## Approved release procedure

1. Confirm the intended Google account. Publishing this account's verification tag allows it to prove Search Console ownership once verification is completed.
2. Obtain the owner's explicit approval to change Cloudflare settings and deploy.
3. Apply the prepared indexing patch, run checks, commit and push the reviewed changes.
4. Configure the retrieved value as the existing backend's `GOOGLE_VERIFICATION` binding through Cloudflare. Preserve every existing secret, the D1 binding, public booking setting, origin restrictions, private backend routing and manual release controls.
5. Deploy the existing private backend with `INDEX_PUBLIC=yes`. No database migration, appointment or account change, new service, paid feature, analytics dependency or Pages gateway rewrite is needed.
6. Verify the live tag, canonicals and absence of public noindex directives on all sitemap URLs. Recheck private-route noindex/no-store, redirects and sitemap exclusion.
7. The owner can click Verify in the open Search Console tab after the tag is live. Do not mark ownership complete before Google confirms it. Do not remove the tag after successful verification.
8. Submit `https://intimacare-clinic.pages.dev/sitemap.xml` and use URL Inspection for the English and Hindi homepages after ownership and indexing readiness are confirmed. Submission and indexing requests are separate from Google's indexing outcome.

## Rollback

If public-page checks fail, restore `INDEX_PUBLIC=no` and redeploy only after the owner approves that action. Keep the verification tag, authentication, secrets and database intact. No restoration or data reset is part of this proposal.

## References

- [Google ownership verification](https://support.google.com/webmasters/answer/9008080)
- [Google noindex documentation](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
