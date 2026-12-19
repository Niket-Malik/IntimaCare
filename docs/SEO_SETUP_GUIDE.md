# Google search setup

Fresh Search Console follow-up (19 December 2026): valid robots/sitemap HTTP 200/XML, all 14 self-canonicals and private noindex checks passed. Google sitemap live fetch Successful; one resubmission accepted, but processing still Couldn't fetch / 0 discovered. Individual URL Inspection confirmed **1 indexed (/en), 13 not indexed (URL is unknown to Google)**. Aggregate Page indexing report remains processing. One /hi request hit daily quota; further requests stopped. No concrete code/config defect established and no deployment performed. See [dated evidence](SEARCH_CONSOLE_STATUS.md).

Retain the existing property and verification tag. Do not repeat submissions immediately or conflate indexability with actual indexed status.

1. Open [Search Console](https://search.google.com/search-console) in the clinic’s account and add the deployed HTTPS address as a URL-prefix property. For a purchased domain, use a Domain property and DNS verification when available. [Google verification methods](https://support.google.com/webmasters/answer/9008080)
2. For HTML-tag verification, copy just the content value into `GOOGLE_VERIFICATION`, redeploy if required, and select Verify in Search Console. Leave the verification value in place.
3. Open Sitemaps and submit `sitemap.xml`. Open the submitted sitemap and confirm it contains the seven public routes in both languages. [Google sitemap instructions](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
4. Open URL Inspection for public home, clinic hours and doctor pages. Check the live URL, request indexing where appropriate and return to the Page indexing report to check outcomes. [URL Inspection](https://support.google.com/webmasters/answer/9012289)
5. The clinic owner should claim or create the [Google Business Profile](https://www.google.com/business/), then use the verification method offered by Google. Update the website field to the exact public origin once verified. [Business verification](https://support.google.com/business/answer/7107242)
6. Keep the verified clinic name, address, phone, hours, holidays and doctor details consistent in the website and Business Profile. Review Search Console after site, domain or address changes. Include locality and practitioner names naturally where supported by verified information.

Public routes use SSR, canonicals, language alternates and social metadata. Clinical structured data appears after sufficient clinic facts are supplied. The app issues noindex for private routes and until the configured public origin and `INDEX_PUBLIC=yes` are present. Indexing and rankings depend on Google.
