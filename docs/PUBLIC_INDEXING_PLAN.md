# Historical public indexing release — 18 December 2026

The plan below preserves the original approval and former-host evidence. It is superseded for the current domain by [Search Console status](SEARCH_CONSOLE_STATUS.md) and [SEO setup](SEO_SETUP_GUIDE.md). The current sitemap already processed successfully and `/en` is owner-confirmed indexed. Do not execute old submission, verification-tag or rollback steps on the active site.

## Original plan (historical)


For subsequent indexing work use `https://intimayucare.com/` and its sitemap; verify ownership in Search Console first. The earlier plan below records the former origin.

Prepared on 18 December 2026 for `https://intimacare-clinic.pages.dev/`.
The owner subsequently approved publication of the retrieved verification tag for the currently signed-in Google account, enabling public indexing, and pushing/deploying the reviewed changes. This document records that release procedure; it does not authorize any later deployment or account change.

## Released status

Commit `893d645823c1e81280ab814df70ec2963bd48aa0` was pushed and deployed. GitHub Verify passed. The live tag and public indexing eligibility were checked for all 14 public URLs, while private routes retained noindex/no-store and sitemap exclusion. Search Console ownership was subsequently verified and Overview access confirmed.

Fresh Search Console follow-up (19 December 2026): valid robots/sitemap HTTP 200/XML, all 14 self-canonicals and private noindex checks passed. Google sitemap live fetch Successful; one resubmission accepted, but processing still Couldn't fetch / 0 discovered. Individual URL Inspection confirmed **1 indexed (/en), 13 not indexed (URL is unknown to Google)**. Aggregate Page indexing report remains processing. One /hi request hit daily quota; further requests stopped. No concrete code/config defect established and no deployment performed. See [dated evidence](SEARCH_CONSOLE_STATUS.md).

## Verified pre-release state

- Before release, the signed-in Google account could not access the exact URL-prefix property. Google offered ownership verification.
- Google's HTML meta-tag value was retrieved for that account before publication; ownership was pending at that time.
- The existing backend supported `GOOGLE_VERIFICATION`; no live tag was present before the approved release.
- Before release, all 14 public URLs returned HTTP 200, matching canonicals and noindex headers with `INDEX_PUBLIC=no`. The released configuration is now `yes`.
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
8. The original plan proposed submitting the former Pages hostname sitemap and inspecting the two homepages. That historical workflow is superseded by the successful current-domain sitemap evidence; it must not be repeated now.

## Rollback

If public-page checks fail, restore `INDEX_PUBLIC=no` and redeploy only after the owner approves that action. Keep the verification tag, authentication, secrets and database intact. No restoration or data reset is part of this proposal.

## References

- [Google ownership verification](https://support.google.com/webmasters/answer/9008080)
- [Google noindex documentation](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
