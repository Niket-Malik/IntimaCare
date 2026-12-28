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
| Retired-origin notification subscription cleanup | PENDING | Four subscriptions have no reliable origin; preserve them and revoke unwanted device permissions locally. Explicit foreign-origin delivery blocked. |
| Restore both original doctor photographs | DEFERRED | Owner postponed. |
| Physical iPhone PWA notification testing | DEFERRED | Owner postponed. |
| Hindi homepage indexing verification | DEFERRED | Owner postponed. |
| Remaining public-page indexing verification | DEFERRED | Owner postponed. |
| Google Search title refresh | EXTERNAL | Subject to Google crawling and search processing. |
| Google Search description refresh | EXTERNAL | Subject to Google crawling and search processing. |
| Google Search favicon refresh | EXTERNAL | Subject to Google crawling and search processing. |
| Custom GitHub social preview image | OPTIONAL | Only if separately requested. |
| Permanent hostname rejection implementation | PENDING | Local 410 gateway test passed; pending live verification. |
| Official-domain SEO protection | PENDING | Baseline 14 public pages and metadata recorded; pending post-release check. |
| Search Console removal submission | PENDING | Existing retired URL-prefix property verified owner; 1 indexed URL, 1 not indexed; obsolete sitemap reported Couldn't fetch. |
| Google permanent deindexing | EXTERNAL | Google must recrawl and remove the indexed result. |

Backup automation and additional retention-cleanup implementation remain outside scope. See [Security](SECURITY_GUIDE.md) and [Backup](BACKUP_AND_RESTORE.md) for approved policy and operational procedures.

## Production release

Current application `2473aa82872d0acd2d70657d6f295d4aea979c62`, Worker `593f74c8-96f8-4beb-b94f-ae0199ea69a0` (100% active); gateway unchanged, Pages `c0e82474-5fa4-4394-bea3-cb5339723ef0`. Previous Worker `03da34a7-c74d-47a7-bbb3-6854c6e73daf` is the immediate rollback target. See [deployment guide](DEPLOYMENT_GUIDE.md).

## Verification and platform constraints

Targeted checks: TypeScript, Vite production build, 10 unit cases, production-origin gateway integration (including rejection of known foreign subscription and continued unknown-origin delivery), and 13 isolated browser cases passed. All 38 documentation links resolved. The D1 read-only check found four subscriptions without origin metadata, zero conclusively foreign; no subscription or patient/appointment row was deleted. D1 quick_check passed, foreign-key violations zero, seven migrations applied.

The Pages project has one public custom domain plus its platform-generated hostname; no second custom domain. Exact-origin rejection covers the generated hostname and preview aliases. Production/preview automatic deployment remains disabled. The GitHub integration retained its previous display name even after the same-repository metadata update; disconnect/reconnect is unnecessary for direct reviewed releases and risks reauthorization. Worker and D1 resource names, active workspace root, session and preference keys, archive format, older cache cleanup prefix, delivery tags and test compatibility references remain to preserve functionality and recovery. Original MIT copyright wording is retained. DNS record API access was denied; current HTTPS and public DNS remain verifiable, and no DNS modification was made. Google branding completion is owner-confirmed; the previously verified exact callback and sole production origin were preserved without console edits.

Final live verification: all 14 public pages returned 200 with current canonical branding, the service worker matched the build hash, protected routes were noindex, and thirteen generated-hostname probes (including a non-authenticated push registration attempt) returned 421 without Location headers. All 16 Worker binding names/types match the prior version. Post-release D1 confirmed quick_check ok, zero foreign-key violations, seven migrations and five subscriptions: one current-origin, four unknown, zero confirmed foreign. No subscriptions were removed by cleanup.

The repository traversal found 111 legacy-name occurrences before cleanup and 67 after (case-insensitive matches including Hindi spelling); the remaining occurrences are confined to compatibility/persistence or infrastructure identifiers, old-origin regression fixtures and copyright. No user-facing old brand remains. The 30 documentation files under `docs` were consolidated to 11; 22 superseded guides removed from the current tree and three focused guides added. Git preserves all earlier documentation. No active workspace root, backup archive or production resource was moved or recreated.
