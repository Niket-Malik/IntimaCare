# IntimaYucare project status

Authoritative status for `https://intimayucare.com`. Evidence distinguishes automated implementation, deployment verification and owner-confirmed manual results.

| Item | Status | Evidence / next step |
| --- | --- | --- |
| Custom domain configuration | DONE | Deployment and public smoke verified. |
| Cloudflare DNS configuration | DONE | Deployment and public smoke verified. |
| SSL and HTTPS redirection | DONE | Deployment and public smoke verified. |
| IntimaYucare branding and Logo B | DONE | Deployment and public smoke verified. |
| Public website redesign | DONE | Deployment and public smoke verified. |
| Browser favicon update | DONE | Deployment and public smoke verified. |
| PWA branding update | DONE | Deployment and public smoke verified. |
| Production deployment | DONE | Deployment and public smoke verified. |
| Patient portal redesign | DONE | Automated implementation and regression checks. |
| Doctor dashboard redesign | DONE | Automated implementation and regression checks. |
| English and Hindi support | DONE | Automated implementation and regression checks. |
| Doctor Accept button fix | DONE | Automated implementation and regression checks. |
| Notification branding fix | DONE | Automated implementation and regression checks. |
| Backend duplicate-event protection | DONE | Automated implementation and regression checks. |
| Contact page email center alignment | DONE | Automated implementation and regression checks. |
| Patient Google Login verification | DONE | Owner-confirmed manual verification. |
| Doctor Password and TOTP verification | DONE | Owner-confirmed manual verification. |
| Doctor Accept button live retest | DONE | Owner-confirmed manual verification. |
| Android PWA final verification | DONE | Owner-confirmed manual verification. |
| Google Branding verification and publication | DONE | Owner-confirmed manual verification. |
| English homepage indexing | DONE | Owner-confirmed manual verification. |
| Turnstile booking | DONE | Owner-confirmed manual verification. |
| Clinic privacy decisions | DONE | Owner-confirmed manual verification. |
| Backup/recovery drill | DONE | Owner-confirmed manual verification. |
| Cloudflare usage and billing check | DONE | Owner-confirmed manual verification. |
| Google OAuth app name update | DONE | Google Console save verified. |
| Google OAuth logo update | DONE | Google Console save verified. |
| Google OAuth client display name update | DONE | Google Console save verified. |
| GitHub repository identity | DONE | GitHub API/Git verification. |
| GitHub repository description and topics | DONE | GitHub API/Git verification. |
| GitHub website URL update | DONE | GitHub API/Git verification. |
| MIT License review | DONE | Original MIT license and attribution preserved. |
| Search Console domain ownership | DONE | Verified Domain Property, sitemap Success and 14 public URLs. |
| Sitemap submission and processing | DONE | Verified Domain Property, sitemap Success and 14 public URLs. |
| D1 database integrity | DONE | Read-only integrity: quick_check ok, zero FK violations, seven migrations; existing DB identity. |
| Production data preservation | DONE | Read-only integrity: quick_check ok, zero FK violations, seven migrations; existing DB identity. |
| Rollback readiness | DONE | Prior deployment versions and Git checkpoints retained. |
| GitHub CI verification | DONE | GitHub Verify run [40](https://github.com/Niket-Malik/IntimaYucare/actions/runs/52317991487) successful, including full automated suite. |
| Technical identity cleanup | DONE | Current user-facing identity consistent; technical identifiers retained for compatibility and platform safety. |
| Turnstile widget display name | DONE | Existing widget renamed; sole hostname, sitekey and managed mode unchanged. |
| Final documentation consolidation | DONE | Current standalone guides, one authoritative task tracker. |
| Retired-origin notification subscription cleanup | PENDING | Read-only audit: 5 subscriptions (1 confirmed current, 4 unknown, 0 confirmed retired or expired). Zero eligible deletions; explicit foreign-origin delivery blocked. Device-local cleanup and acceptance of retained unknown devices await owner confirmation. |
| Restore both original doctor photographs | DEFERRED | Owner postponed. |
| Physical iPhone PWA notification testing | DEFERRED | Owner postponed. |
| Hindi homepage indexing verification | DONE | Google Search Console URL Inspection: URL is on Google / Page is indexed. Last crawl Dec 28, 2026, 12:16:21 PM (Googlebot smartphone); crawl and indexing allowed, fetch successful. Declared and Google-selected canonical are the inspected `/hi` URL. Live HTTP 200, self canonical, en/hi/x-default alternates, no noindex, sitemap inclusion verified. Inspection discovery reports Temporary processing error for sitemaps; the live sitemap returns 200 with all 14 URLs, including `/hi`. No indexing request was needed. |
| Remaining public-page indexing verification | DEFERRED | Owner postponed. |
| Google Search title refresh | DONE | Owner-confirmed Google Search screenshot (Dec 30, 2026) and subsequent direct Search results inspection show IntimaYucare titles for English and Hindi. English last-crawled HTML now contains the current title. |
| Google Search description refresh | DONE | Owner-confirmed Google Search screenshot (Dec 30, 2026) and subsequent direct Search results inspection show updated IntimaYucare snippets for English and Hindi. Google may generate snippets from page content. |
| Google Search favicon refresh | EXTERNAL | Dec 30, 2026: Search results and the Search Console property icon still show the former green plant. The latest English crawl contains current favicon declarations, and all tested live icons match Logo B. Await Google favicon processing; next read-only check Jan 6, 2027. |
| Custom GitHub social preview image | OPTIONAL | Only if separately requested. |
| Permanent hostname rejection implementation | DONE | Live HTTP 410 on 36 browser/Googlebot GET probes and four additional methods; no Location header, no application content. |
| Official-domain SEO protection | DONE | 14/14 HTTP 200; metadata, sitemap and robots hashes identical before/after. Domain ownership verified, sitemap Success with 14 discovered URLs, English homepage indexed. |
| Search Console removal submission | DONE | Verified owner; prefix request accepted Dec 28, 2026, status Processing request. Obsolete sitemap removed, submitted list empty. |
| Google permanent deindexing | EXTERNAL | Before submission, Google reported 1 indexed (/en, last crawled Dec 18, 2026), 1 not indexed. Temporary request is processing; permanent removal awaits recrawl. |

Task counts (Dec 30, 2026): 54 tracked, 47 DONE, 1 PENDING, 3 DEFERRED, 2 EXTERNAL, 1 OPTIONAL. Completion is 47/54 (87.0%), including deferred and optional items in the denominator.

Backup automation and additional retention-cleanup implementation remain outside scope. See [Security](SECURITY_GUIDE.md) and [Backup](BACKUP_AND_RESTORE.md) for approved policy and operational procedures.

## Production release

Current gateway source `56397f3e02d8c3f6c763895cd67f8d607f6b193d`, Pages `28333dce-ce27-4eba-9dfe-855e0fa8b075` (production/main). Worker application source `0e597aba6fa113e4dc57d76ca5656221e1876dbc`, Worker `06e3a548-bcc2-445b-a873-8864e159a34b` (100% active). Immediate Worker rollback is `62fcc222-28b1-4836-90c3-a095d7f1bf5e`. Gateway rollback is Pages `c0e82474-5fa4-4394-bea3-cb5339723ef0` if separately required. See [deployment guide](DEPLOYMENT_GUIDE.md).

## Verification and platform constraints

Targeted checks: TypeScript, Vite production build, 10 unit cases, production-origin gateway integration (including rejection of known foreign subscription and continued unknown-origin delivery), and 13 isolated browser cases passed. All 38 documentation links resolved. The D1 read-only check found four subscriptions without origin metadata, zero conclusively foreign; no subscription or patient/appointment row was deleted. D1 quick_check passed, foreign-key violations zero, seven migrations applied.

The Pages project has one public custom domain plus its platform-generated hostname; no second custom domain. Exact-origin rejection covers the generated hostname and preview aliases. Production/preview automatic deployment remains disabled. The GitHub integration retained its previous display name even after the same-repository metadata update; disconnect/reconnect is unnecessary for direct reviewed releases and risks reauthorization. Worker and D1 resource names, active workspace root, session and preference keys, archive format, older cache cleanup prefix, delivery tags and test compatibility references remain to preserve functionality and recovery. Original MIT copyright wording is retained. DNS record API access was denied; current HTTPS and public DNS remain verifiable, and no DNS modification was made. Google branding completion is owner-confirmed; the previously verified exact callback and sole production origin were preserved without console edits.

Prior identity-cleanup verification: all 14 public pages returned 200 with current canonical branding, the service worker matched the build hash, protected routes were noindex, and thirteen generated-hostname probes (including a non-authenticated push registration attempt) returned 421 without Location headers. All 16 Worker binding names/types match the prior version. Post-release D1 confirmed quick_check ok, zero foreign-key violations, seven migrations and five subscriptions: one current-origin, four unknown, zero confirmed foreign. No subscriptions were removed by cleanup.

The repository traversal found 111 legacy-name occurrences before cleanup and 67 after (case-insensitive matches including Hindi spelling); the remaining occurrences are confined to compatibility/persistence or infrastructure identifiers, old-origin regression fixtures and copyright. No user-facing old brand remains. The 30 documentation files under `docs` were consolidated to 11; 22 superseded guides removed from the current tree and three focused guides added. Git preserves all earlier documentation. No active workspace root, backup archive or production resource was moved or recreated.

## Permanent hostname removal evidence — 28 December 2026

The retired URL-prefix property `https://intimacare-clinic.pages.dev/` showed verified-owner access. Its Page indexing report listed 1 indexed URL (`/en`, last crawled Dec 18) and 1 not indexed before removal. Search Console confirmed **Request submitted** with scope **Starts with: https://intimacare-clinic.pages.dev/**, type **Temporarily remove URL**, requested **Dec 28, 2026**, status **Processing request**. [Retired property removal report](https://search.google.com/search-console/removals?resource_id=https%3A%2F%2Fintimacare-clinic.pages.dev%2F). The obsolete `/sitemap.xml` entry (Couldn't fetch, 0 discovered) was removed and submitted sitemap count verified zero. No property was deleted. Google must process and recrawl; the current index count is no assurance of permanent removal.

The specific hostname now returns 410 Gone with no-store and supplementary noindex, before any Worker call, under browser and Googlebot user agents. 36/36 GET probes and HEAD, POST, PUT, OPTIONS returned 410 with no redirect. The deployment alias retains 421/noindex. All 14 official URLs returned 200 and the captured SEO metadata hashes, sitemap XML and robots.txt remained identical. No retired links appeared in public HTML; private routes remained noindex; Logo B favicon returned 200. Official Search Console property is verified owner, sitemap Success with 14 discovered URLs, `/en` shown as URL is on Google / Page is indexed. No indexing request for the official property was submitted.

TypeScript, Vite production build, 7 focused unit tests and the production-origin gateway integration passed. [GitHub Verify run 42](https://github.com/Niket-Malik/IntimaYucare/actions/runs/52352452282) completed successfully. Only the Pages gateway was deployed; Worker version and bindings, D1, credentials, notifications and Google OAuth configuration were preserved. Production/preview auto-deploy remains disabled and preview binding remains closed.

## Notification subscription verification — 28 December 2026

Read-only D1 aggregate inspection found 5 registrations: 1 current origin and 4 missing origin metadata. No confirmed retired origin or recorded permanent-expiry evidence; 20 provider-accepted delivery records, zero event/endpoint duplicates, quick_check ok, zero foreign-key violations and seven migration records. Registration timestamps are overwritten on upsert, and provider host/type and registration dates cannot establish the site origin. Origin recording was added in source `2fd979d`; the existing delivery schema predates that recording. No usable historical origin registration logs were available (Worker observability disabled). No production subscription was eligible for deletion, so no recovery export or database mutation was performed.

Targeted isolated regression tests exercise current-origin authenticated registration, retired-host and foreign-origin rejection, preserved unknown-origin devices, once-only delivery claims, provider 404/410 cleanup, temporary failure preservation, and a refresh during an in-flight provider response. Expiry deletion is guarded by the delivered registration snapshot to preserve any newer registration. TypeScript, production build and 10 unit cases passed; live non-authenticated retired-host registration returns 410 and official API rejects a retired-origin mutation with 403. No real notifications were sent for identification.

Final live smoke after the Worker-only release confirmed public homepage and service worker 200, retired registration 410 with no redirect, current API foreign-origin and unauthenticated registration 403, and all 16 Worker binding names/types equal to the prior version. Production D1 still has 5 subscriptions (1 current, 4 unknown, 0 confirmed retired or expired); integrity ok, no foreign-key violations, 7 migrations. No existing subscription, patient or appointment row was removed or modified by cleanup, and no production notification was sent for testing. The Pages gateway and HTTP 410 behavior are unchanged.

[GitHub Verify run 46](https://github.com/Niket-Malik/IntimaYucare/actions/runs/52355464125) passed. Android access unavailable in the current session; owner confirmation of site-specific Brave cleanup and retention of the four unidentified subscriptions is still required. The subscription cleanup status therefore remains PENDING.

## Google search branding verification — 28 December 2026

Google Search Console English homepage is indexed, last crawl Dec 28 at 12:53:49 AM (Googlebot smartphone), fetch successful, indexing permitted, Google-selected canonical is the inspected URL. Its View crawled page HTML visibly contains the previous brand in the title, meta description and Open Graph title, with earlier unversioned icon declarations. The Hindi homepage is indexed; last crawl Dec 28 at 12:16:21 PM, and its crawled title and description already contain IntimaYucare. A public Google `site:intimayucare.com` query displayed the old English title, an alternate English snippet, the new Hindi title/snippet, and the prior favicon on both results. This is direct evidence of stale English crawl metadata and search appearance, while actual favicon crawl timing is not exposed.

Both live homepages return 200, with identical browser/Googlebot head hashes, current brand titles and localized descriptions, self canonicals, reciprocal en/hi and x-default alternates, current Open Graph/Twitter metadata, no noindex or legacy public-facing brand text. Root returns 302 `/en` for browser/Googlebot without a locale cookie and 302 `/hi` for Hindi preference; no-store. Existing localization is preserved. Logo B ICO is 192x192, SVG has square 192x192 viewBox, PNGs are 192x192 and 512x512. All declared and related icon assets returned 200 for browser, Googlebot and Googlebot-Image user agents and exact repository bytes, including versioned and unversioned URLs. No stale CDN bytes were observed; ordinary cache responses revalidated. robots.txt permits homepages and icons. The user-agent probes establish HTTP behavior, while Search Console provides actual Google crawl evidence.

A site-identity gap was found: WebSite schema used locale-specific paths as separate site URLs and lacked a domain fallback, while homepage Organization logo markup was missing. The backend now emits the common domain-level WebSite identity with name IntimaYucare, alternateName `intimayucare.com`, canonical root URL, multilingual support and a publisher reference to a homepage Organization/MedicalClinic node using the existing approved 512px icon. Existing locale page canonicals, contact/clinic information and SEO copy are preserved. [Google site name guidance](https://developers.google.com/search/docs/appearance/site-names) and [favicon guidance](https://developers.google.com/search/docs/appearance/favicon-in-search). No favicon asset replacement or cache purge required. TypeScript, production build, six search-appearance browser cases and production-origin gateway test passed.

Post-release live verification: `/en` and `/hi` returned 200 for browser and Googlebot with matching head hashes and exactly one shared WebSite node (IntimaYucare, root URL, domain fallback), publisher-linked Organization and Logo B 512px URL; both localized canonicals remain intact. Googlebot-Image favicon probes matched repository bytes. Root 302 `/en`, all 14 sitemap URLs and retired-host 410 preserved. Worker binding names/types match prior version; only Worker released, Pages gateway unchanged. Google Search Console confirmed **Indexing requested** for `https://intimayucare.com/en` once after the schema correction, added to the priority crawl queue. Hindi already displays updated title and description, so no duplicate or unrelated requests were made. Search title, description and favicon refresh remain EXTERNAL until current appearance is visibly confirmed. The fix is on main at `0e597aba6fa113e4dc57d76ca5656221e1876dbc`; the associated GitHub Verify run [#49](https://github.com/Niket-Malik/IntimaYucare/actions/runs/52359099234) completed successfully. This confirms the deployment and code checks, not a refreshed Google Search result.

## Google Search favicon investigation — 30 December 2026

The owner confirmed from an actual Google Search screenshot that both English and Hindi titles and descriptions display current IntimaYucare branding, while the old green plant favicon remains. A direct read-only Google Search inspection (`site:intimayucare.com`) corroborated both updated titles and snippets and the former icon. The English snippet is generated from relevant clinic page copy. Title and description refreshes are DONE; favicon remains EXTERNAL.

In the verified `intimayucare.com` Domain Property, Search Console showed both homepages indexed. English last crawl advanced to Dec 29, 2026, 4:44:24 PM (Googlebot smartphone), successful fetch, crawl/indexing allowed, self canonical selected and discovery through the official sitemap. Its stored HTML contains the new title, description, ICO, SVG, both `?v=2` PNG declarations and Apple touch icon. Hindi last crawl remains Dec 28, 2026, 12:16:21 PM, with the current title/description and earlier unversioned PNG references. Those earlier URLs also deliver Logo B today. The Search Console property thumbnail still shows the old plant. These are actual homepage crawl results; the favicon-specific retrieval/processing timestamp and response are unavailable in URL Inspection.

Live browser, Googlebot and Googlebot-Image user-agent GET probes returned HTTP 302 from `/` to `/en`, `no-store`, and HTTP 200 on both localized homepages with byte-identical head hashes across agents for each locale. The Hindi preference redirects to `/hi`. Both homepages have the same four `rel="icon"` declarations (`/favicon.ico`, `/favicon.svg`, `/icon-192.png?v=2`, `/icon-512.png?v=2`) and one Apple touch icon using the same 192px PNG. No conflicting shortcut icon or legacy declaration appears. The live metadata, self canonicals, bilingual alternates, WebSite root identity, Organization 512px logo and IntimaYucare Open Graph fields are consistent. The Open Graph image is the approved redesign's clinic-themed hero photograph (`/hero-1100.webp`), which is distinct from the search favicon. The manifest has current name/short name and the same versioned Logo B PNG icons. The browser tab uses the updated icon.

All eight icon/mark URLs (ICO, favicon SVG, additional icon SVG, brand-mark SVG, 192/512 PNGs with and without `?v=2`) returned 200 with the correct image MIME type and repository-identical SHA-256 bytes for all three agents (24/24). No redirect, HTML fallback or challenge response occurred. The ICO contains exactly one 192x192 PNG entry byte-for-byte equal to `icon-192.png`; there are no embedded older sizes. The PNG assets are 192x192 and 512x512. The favicon SVG and identical `icon.svg` are square 192px with the Logo B mark; the extra brand-mark SVG has a square 160px viewBox. Both PNGs were visually inspected and show the teal human figure on an ivory field. The three historical icon Git blobs differ from current assets. No legacy icon was found in served favicon assets. The manifest and Open Graph image also returned correct MIME types and repository-identical bytes.

Cloudflare returned revalidated icon responses with `Cache-Control: public, max-age=14400, must-revalidate` and stable ETags across agents and query variants. A conditional ICO GET with its current ETag returned 304. Last-Modified was absent on these responses; ETags supply validators. Cache ages were zero or absent. The manifest is dynamic and revalidates. No stale icon bytes or bot challenge appeared in the sampled responses. robots.txt allows homepages and icons and disallows API paths only; sitemap returned 200 with 14 URLs. The retired hostname still returns 410. User-agent probes do not establish the behavior of every Cloudflare edge or a verified Googlebot-Image source IP. Actual Google homepage crawl success is established by Search Console, but historical Googlebot-Image requests and Cloudflare security logs were not available in this investigation.

Current [Google favicon requirements](https://developers.google.com/search/docs/appearance/favicon-in-search) support a homepage redirect, stable accessible icon URLs, one favicon identity per hostname, and square ICO/PNG files of at least 8px (recommended over 48px). The declared ICO and PNGs meet these requirements. No technical defect was identified and Google-side favicon recrawling or cached search appearance is the likely dependency. Google documents a refresh window of days to weeks. Recheck the visible result on Jan 6, 2027, with timing subject to Google's processing. Google OAuth branding and Organization structured-data logo are independent mechanisms. No second indexing request, live URL test, sitemap resubmission, removal request change, cache purge, asset change, production deployment or data mutation was performed. This investigation requires only this documentation update. Prior test and deployment evidence remains historical; application tests were not rerun.
