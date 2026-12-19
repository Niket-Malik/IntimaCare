# Launch checklist

Latest known evidence and limitations: [deployment status](DEPLOYMENT_STATUS.md).
Completed owner device/auth checks must not be requested again just to refresh this checklist.

The previous deployed application release (`b0e01ea`) includes the category-wise Add-button correction, bilingual required-field validation and signed-in confirmation/history/notification links. Guest confirmation and production booking/indexing flags are preserved. Local verification recorded 24 unit tests and 48 browser tests; deployment and matching live assets were subsequently verified. Production records and existing flags were unchanged.

Earlier application release: categorized services and local-only Demo notice suppression were pushed and deployed from `9313367`, then verified live in both languages at mobile, tablet and desktop widths. Local release checks passed (21 unit / 35 browser tests, typecheck, build, gateway). Release metadata and preserved-record checks are recorded in deployment status. See [services](SERVICE_CATEGORIES.md) and [local development](LOCAL_DEVELOPMENT.md).

- [x] Deploy the existing Pages gateway/private Worker with the production D1 binding and approved clinic import.
- [x] Publish the responsive header and patient notification/toast fixes; GitHub release checks passed.
- [x] Retain owner confirmation of production doctor password/TOTP and first/returning Google patient login.
- [x] Retain owner confirmation of Android/Windows push delivery and link navigation, including the installed Android patient app fix.
- [x] Live appointment booking and Turnstile-protected submission — manually verified by the owner, explicitly reconfirmed 18 December 2026; not independently retested by Codex.
- [x] Publish the verification tag and enable public indexing while preserving private-route noindex/no-store and sitemap exclusion.
- [x] Confirm Search Console access and submit the public sitemap.
- [x] Create a fresh encrypted production archive, verify all exported rows/schema and integrity through an isolated local SQLite restore, and remove temporary plaintext.
- [x] Record the owner's confirmation of a separate-device encrypted backup copy.
- [x] Both doctor profiles, photos, experience and specialization details — manually verified complete by the owner on 18 December 2026; no independent certification of professional claims or image rights.
- [x] Privacy clinic identity/contact, data-retention duration and under-18 policy — manually verified complete by the owner on 18 December 2026. No independent legal sign-off or consent-version change is claimed.
- [x] Inspect Google Audience on 19 December 2026: matched production-configured client shows External / Testing; evidence and live-binding identification limitation recorded in [OAuth audience review](OAUTH_AUDIENCE_REVIEW.md).
- [x] Deploy approved bilingual Terms and verify both languages/mobile/desktop; preserve Privacy Policy and production records.
- [x] Save/reopen the three approved Branding URLs; observe External / Testing and enabled Publish app.
- [ ] Obtain separate approval for Publish app and any Google review submission/scope action; satisfy requirements actually presented. No Publish or verification was submitted.
- [x] Backup/recovery, including off-device backup and recovery-key restoration — manually verified complete by the owner on 18 December 2026. Future quota behavior and production capacity remain ongoing monitoring concerns.
- [ ] Review access, rate limits, suppression of sensitive logs and data retention with a security reviewer.
- [x] Record the owner's manual confirmation of off-device and recovery-key restoration. Codex did not repeat this private restoration. Backup frequency and recovery targets are operational parameters, not measured guarantees in this report.
- [x] Android/PWA installation, offline behavior and the device checks completed by the owner, including Android push delivery — manually verified complete on 18 December 2026. No unreported iOS/browser/accessibility scenario is inferred.
- [ ] Resolve or observe successful sitemap processing. Latest status is Couldn't fetch despite successful local and Google live-fetch tests; no exact cause is confirmed.
- [ ] Retry homepage indexing after Google's daily quota resets and review the indexing report when available. Neither homepage was confirmed indexed.
- [ ] Review Google Business Profile eligibility/ownership if the clinic wants one; no verification has been confirmed.
- [x] Current Cloudflare usage and billing — manually verified complete by the owner on 18 December 2026. Earlier read-only plan/usage observations remain historical; CPU optimization is separately deferred and future cost/reliability is not guaranteed.
- [ ] Decide whether free-tier reliability is adequate before admitting real patient data.

Local operational handover and bilingual privacy draft: [operations handover](OPERATIONS_HANDOVER.md). Owner privacy details, clinic content, recovery restoration, Android/PWA/device checks and billing are now complete based on the latest manual confirmation. Those owner manual checks were not independently repeated. The separately approved Terms rollout is recorded below.

Terms release is complete from `2ffa66a`; live bilingual content/links and unchanged Privacy Policy/records are verified. The three Branding URLs are saved; publication remains separately approval-gated. See [release evidence](TERMS_OF_USE.md).
