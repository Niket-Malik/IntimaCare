# Search Console sitemap and indexing evidence

## Current domain

- Property `sc-domain:intimayucare.com` (Domain Property). Ownership verified via Cloudflare DNS TXT on 27 December 2026; all pre-existing DNS records preserved. Token intentionally omitted.
- `https://intimayucare.com/sitemap.xml` returned HTTP 200 and valid XML with 14 public HTTPS URLs, seven per language. Google displayed Sitemap submitted successfully, then Success and 14 discovered pages. The owner later confirmed `/en` indexed. Remaining 13 actual indexing records and property aggregate are unverified.
- Phase 2 release does not revisit Search Console, change the verification record, resubmit the sitemap or request indexing. Final SEO verification is deferred to the owner. [Current SEO guide](SEO_SETUP_GUIDE.md).

## Historical evidence: former Pages URL-prefix property, 19 December 2026

All counts, errors and proposed requests below applied to `https://intimacare-clinic.pages.dev/` before domain cutover. They must not be used as current new-domain instructions.

Checked 19 December 2026 using fresh public HTTP/XML responses and the existing authorized Google Search Console URL-prefix property https://intimacare-clinic.pages.dev/. No code, production configuration, credentials, ownership access, patient/appointment data, deployment, commit or push changed. No unit test/build ran. Documentation changes are local only.

## Public technical verification

- robots.txt returned HTTP 200, User-agent: *, Disallow: /api/, and the exact production sitemap reference.
- sitemap.xml returned HTTP 200, application/xml; charset=utf-8, and parsed successfully as XML with the sitemap namespace and UTF-8 declaration. Exactly 14 unique intended HTTPS public URLs and 28 correct English/Hindi alternate links; no foreign origin, query, fragment or private route.
- All 14 public pages returned HTTP 200, matching self-canonicals and no HTTP noindex. Both homepages also had no robots/googlebot meta restriction and correct language alternates.
- Both language versions of book, login, doctor-login, setup, dashboard, portal and guest retained X-Robots-Tag: noindex, nofollow. Protected redirects led to the appropriate login route. No private URL was requested for indexing. /doctor is the public doctor-profiles page, distinct from the private doctor login/dashboard.
- Googlebot user-agent requests returned identical XML/200. These simulated requests alone do not prove real Google crawler access; the Console live test below independently confirms fetch.

## Google-side evidence

Existing property Settings showed verified owner and robots.txt Valid. No new authentication or ownership/access change was necessary.

Before resubmission, Sitemaps showed /sitemap.xml, type Unknown, submitted 18 December, Couldn't fetch, 0 discovered pages. Detail said Sitemap could not be read, last read 12/18/26; no specific HTTP/parse error was exposed in the inspected detail.

Google URL Inspection Live Test of the sitemap on 19 December at 5:26:43 PM (Console display): Google Inspection Tool smartphone, crawl allowed Yes, **Page fetch Successful**, indexing allowed Yes. The sitemap itself was not requested for indexing.

Resubmitted **once during this task** as sitemap.xml. Google displayed **Sitemap submitted successfully**. Final recheck still showed submitted 19 December, type Unknown, **Couldn't fetch / 0 discovered pages**, and blank last-read table cell. Accepted submission is not successful processing or indexing. The fetch issue is not marked resolved; no concrete technical cause was established, and no speculative origin/canonical/gateway/robots/cache/deployment change was made.

## Actual indexed URL records

All 14 public sitemap URLs were individually inspected in Google's indexed-URL record. These results are not inferred from HTTP status, live tests or a site: search.

| Public path | Google indexed record |
| --- | --- |
| /en | **Indexed: URL is on Google / Page is indexed** |
| /en/doctor | Not indexed: URL is unknown to Google |
| /en/services | Not indexed: URL is unknown to Google |
| /en/hours | Not indexed: URL is unknown to Google |
| /en/contact | Not indexed: URL is unknown to Google |
| /en/faq | Not indexed: URL is unknown to Google |
| /en/privacy | Not indexed: URL is unknown to Google |
| /hi | Not indexed: URL is unknown to Google |
| /hi/doctor | Not indexed: URL is unknown to Google |
| /hi/services | Not indexed: URL is unknown to Google |
| /hi/hours | Not indexed: URL is unknown to Google |
| /hi/contact | Not indexed: URL is unknown to Google |
| /hi/faq | Not indexed: URL is unknown to Google |
| /hi/privacy | Not indexed: URL is unknown to Google |

**Observed sitemap set: 1 indexed, 13 not indexed, 0 unchecked.** These are individual inspection counts, not property-wide aggregate counts. The Page indexing report still said Processing data, please check again in a day or so. Aggregate counts/exclusion breakdown were unavailable.

For /en, Google recorded a successful Googlebot smartphone crawl on 18 December 2026 at 11:58:02 PM (Console display), crawl/indexing allowed, declared canonical /en and Google-selected canonical Inspected URL. It showed no referring sitemaps and the public root as referring page. Its indexed state therefore does not prove successful sitemap processing or visibility/ranking for a particular query.

## Requests, blockers and next steps

- Did not request /en again because already indexed.
- Attempted /hi once after confirming its public response/canonical. Google displayed **Quota Exceeded**: daily quota exceeded, try again tomorrow. No successful queued request was confirmed. All further manual requests stopped; no quota workaround.
- Recheck existing sitemap processing and Page indexing reports after Google updates them. After quota reset, prioritize one /hi request, then important public Services/Doctors/Contact pages if still not indexed and within quota. Do not repeatedly submit the same URLs or sitemap. Never request private/account/booking indexing.
- If a specific fetch failure appears, diagnose that evidence before proposing production changes. Current evidence does not justify speculative deployment. No indexing guarantee or deadline is given.

References: [Google Sitemaps report](https://support.google.com/webmasters/answer/7451001?hl=en), [Google indexing requests and quota](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
