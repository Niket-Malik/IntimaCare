# IntimaYucare search and sitemap setup

See [production polish](PRODUCTION_POLISH.md#public-metadata) for updated metadata and the restrained recrawl plan.

The current Search Console Domain Property is [intimayucare.com](https://search.google.com/search-console?resource_id=sc-domain%3Aintimayucare.com). DNS TXT ownership was confirmed on 27 December 2026 and the sitemap processed successfully with **14 discovered public URLs**. The owner subsequently confirmed `/en` indexed. Leave the existing TXT and earlier verification binding intact. Remaining actual Google index status is unverified. [Dated evidence](SEARCH_CONSOLE_STATUS.md).

- [robots.txt](https://intimayucare.com/robots.txt) and [sitemap.xml](https://intimayucare.com/sitemap.xml) use the sole canonical origin. The seven public routes in each language are home, doctor, services, hours, contact, FAQ and privacy (including Terms). No individual private booking, login, portal or dashboard URLs belong in the sitemap.
- Phase 2 updates search titles, descriptions, structured metadata, social hero image and favicons through the existing SSR and local asset pipeline. Indexing remains enabled through `INDEX_PUBLIC=yes`; private responses retain noindex/no-store. Google chooses search snippets and favicon display independently.
- The owner will do final post-release Search Console review. Do not resubmit the already processed sitemap or repeat `/en` indexing requests without concrete changed-sitemap or fetch evidence. Check selected public URLs via URL Inspection where appropriate and record Google's actual indexed state; discovered/eligible and indexed are separate outcomes. No private-route indexing requests.
- Optional Business Profile is a separate owner task, no verification or new facts assumed. Use the verified clinic name, actual profile/contact content and the exact new domain.

[Google verification](https://support.google.com/webmasters/answer/9008080) · [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [URL Inspection](https://support.google.com/webmasters/answer/9012289).
