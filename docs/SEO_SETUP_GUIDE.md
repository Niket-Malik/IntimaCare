# SEO and Search Console

Canonical origin: `https://intimayucare.com`. English/Hindi Home, Our Doctors, Services, Clinic Hours, Contact, FAQs and Privacy pages have individual metadata, bilingual alternates, Open Graph/Twitter fields and structured data. Homepage copy avoids hours; visible clinic hours remain available. Public favicon.svg, favicon.ico and 192/512px PNGs use Logo B.

`/robots.txt` references `https://intimayucare.com/sitemap.xml`, containing 14 public URLs. Login, booking, account, guest, setup and dashboard routes are noindex and excluded. API paths are disallowed. Production `INDEX_PUBLIC=yes` enables public indexing.

Use verified Domain Property `intimayucare.com`. Review sitemap processing and eligible URL inspection only when authorized. Do not repeat successful sitemap submissions or request private URL indexing. Sitemap submission differs from actual indexing. Google controls displayed title, description, favicon and refresh timing. See [Project status](PROJECT_STATUS.md).

## Permanent hostname removal

The retired generated hostname returns HTTP 410 Gone for every path and method, including robots.txt and sitemap.xml. No redirect or application content is served. Google can crawl the permanent removal response without a robots.txt prohibition. X-Robots-Tag is supplementary. The official origin and its sitemap remain unchanged. Search Console temporary prefix requests are only submitted for the verified retired property; the current Domain Property is excluded. Permanent deindexing depends on Google recrawling and must be independently confirmed. [Google crawling errors and 404/410 guidance](https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors/) · [Search Console Removals](https://support.google.com/webmasters/answer/9689846). See [Project status](PROJECT_STATUS.md) for submission evidence.
