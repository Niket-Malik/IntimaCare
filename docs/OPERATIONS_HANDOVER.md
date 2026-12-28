# Clinic operations and recovery handover

## Current IntimaYucare handover

Primary site `https://intimayucare.com`; one doctor account and common appointment workflow. The current approved privacy policy uses the configured Contact phone/WhatsApp; acknowledge within seven working days and target action in 30 calendar days subject to necessary exceptions. Account data is retained while active; appointment request data is due for clinic review 12 months after recorded completed, declined or cancelled status. Pending/accepted and unknown historical final timestamps are excluded. Never ask for passwords/TOTP. See [retention implementation](RETENTION_IMPLEMENTATION.md) and [backup/recovery](BACKUP_AND_RESTORE.md). No fixed backup-expiry guarantee or automated purge exists.

The four owner-only post-redesign tasks are Google login, doctor password/TOTP, Android/iPhone PWA push and doctor photograph restoration; Search Console ownership and initial sitemap processing are complete. Final SEO and Google review follow-up are separate. [Current release status](DEPLOYMENT_STATUS.md).

## Historical handover, privacy drafts and prior confirmations

The following material records prior owner decisions and historical drafts; approved policy and current runbooks above supersede obsolete dates/configuration, drafts and pending states.

## Current scope and status — supersedes historical preparation notes

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

OAuth is External / In production; the bilingual Google Privacy release is recorded live and final Branding submission is under review. Homepage ownership review/Publish branding remain with Google; no new Google check occurred here. [Current evidence and pending work](DEPLOYMENT_STATUS.md). Earlier preparation/status statements below are historical and must not override this section.


Prepared 18 December 2026. This is an operator checklist and an unpublished policy draft, not a change to the live website. Do not enter secrets, recovery codes, patient records or private backup paths in this document or Git.

## Latest owner confirmation — complete

On 18 December 2026 the owner explicitly marked live booking/Turnstile, both profiles/photos/experience/specialization, privacy identity/contact/retention/under-18 policy, off-device backup and recovery-key restoration, Android/PWA installation/offline/completed device checks including Android push, and current Cloudflare usage/billing **complete by manual verification**. Codex records that evidence without independently repeating these checks. The exact private recovery material, policy values and device/version matrix are not included. The reference templates below are not the approved clinic policy and are not an outstanding request to redo completed checks.

## Verified baseline

- Production doctor password/TOTP, Google first/returning sign-in, booking/Turnstile and Android/Windows push checks are owner-confirmed. Do not repeat them just to update a checklist.
- The encrypted production backup passed an isolated local restoration, schema/row comparison, integrity, foreign-key, TOTP-decryption and appointment-overlap checks. Temporary plaintext was removed. The owner confirmed an off-device encrypted copy.
- The latest owner confirmation expands the earlier recovery-copy statement: backup/recovery including off-device backup and recovery-key restoration is complete by owner manual verification. Codex did not independently inspect the copy or repeat that restoration.
- Production access checks rejected unauthenticated patient-history and doctor-API reads. Private routes retain noindex/no-store. Current tracked-file pattern checks found no matching credential values or private database/backup files; this was not a complete historical secret audit.
- Current Cloudflare usage and billing are complete based on the latest owner manual verification. Earlier read-only observations found Workers Free active, no payment method and no invoices. No fresh billing inspection was performed for this update, and no future charges/capacity guarantee follows. CPU optimization remains separately deferred.

## Reference templates for a future privacy revision

The owner has manually verified clinic identity/contact, retention duration and the under-18 policy complete. Their exact values were not supplied for transcription and are not inferred or copied into this public-source document. The existing live notice is unchanged. The optional templates below remain reference material, not the clinic's approved policy or a pending verification task. Any future publication of revised text still needs explicit approval and appropriate review.

### English draft — not approved for publication

**Who is responsible:** [clinic legal/operator name]. Privacy requests: [approved contact and request channel].

**Information and use:** We use the name, contact details and appointment information you provide to review and manage appointments. Google Sign-In identifies your patient account. Optional device notifications are not required for booking and contain generic appointment updates. Clinic staff can access appointment information through the protected Doctor Portal.

**Service providers:** Cloudflare hosts the website and database and supplies anti-abuse verification for guest bookings. Google provides patient sign-in. Subscribed devices use their browser/platform push service. Configured external photograph hosts may receive image requests. [Confirm the applicable providers, purposes and relevant processing disclosures with the clinic's reviewer.]

**Retention and requests:** [Approved retention period, start event and permitted exceptions]. Contact [privacy contact] to request access, correction, deletion or withdrawal of consent. We verify identity privately before disclosing or changing records. [State the approved request handling time and any limits on deletion, including encrypted backup retention.]

**Children and young people:** [Approved under-18 policy and, where applicable, the guardian consent and verification process].

**Updates:** [Effective date and new consent version, only after approval].

### Hindi draft — प्रकाशन के लिए स्वीकृत नहीं

**ज़िम्मेदार संस्था:** [क्लिनिक/संचालक का कानूनी नाम]। गोपनीयता संबंधी अनुरोध: [स्वीकृत संपर्क और माध्यम]।

**जानकारी और उपयोग:** आपके नाम, संपर्क विवरण और अपॉइंटमेंट की जानकारी का उपयोग अनुरोध की समीक्षा और अपॉइंटमेंट सँभालने के लिए होता है। Google साइन-इन आपके मरीज़ खाते की पहचान करता है। डिवाइस नोटिफिकेशन वैकल्पिक हैं; अपॉइंटमेंट बुक करने के लिए इन्हें चालू करना ज़रूरी नहीं है। नोटिफिकेशन में सामान्य अपॉइंटमेंट अपडेट होते हैं। अधिकृत क्लिनिक कर्मचारी सुरक्षित Doctor Portal से जानकारी देख सकते हैं।

**सेवा प्रदाता:** Cloudflare वेबसाइट और डेटाबेस होस्ट करता है और अतिथि बुकिंग के लिए दुरुपयोग-रोधी जाँच देता है। Google मरीज़ साइन-इन उपलब्ध कराता है। नोटिफिकेशन चालू करने वाले डिवाइस अपने ब्राउज़र/प्लेटफ़ॉर्म की पुश सेवा का उपयोग करते हैं। बाहरी फोटो होस्ट को तस्वीरों के अनुरोध मिल सकते हैं। [क्लिनिक के समीक्षक से वास्तविक प्रदाताओं और संबंधित विवरणों की पुष्टि कराएँ।]

**जानकारी रखने की अवधि और अनुरोध:** [स्वीकृत अवधि, उसकी शुरुआत और लागू अपवाद]। जानकारी देखने, सुधारने, हटाने या सहमति वापस लेने के लिए [गोपनीयता संपर्क] पर संपर्क करें। जानकारी देने या बदलने से पहले पहचान की निजी तौर पर पुष्टि की जाएगी। [अनुरोध की स्वीकृत समय-सीमा और एन्क्रिप्टेड बैकअप सहित जानकारी हटाने की सीमाएँ लिखें।]

**18 वर्ष से कम आयु:** [स्वीकृत नीति और लागू होने पर अभिभावक की सहमति तथा सत्यापन प्रक्रिया]।

**बदलाव:** [स्वीकृति के बाद प्रभावी तारीख और सहमति का नया संस्करण]।

## Patient requests and retention procedure

1. Receive requests through the approved private channel. Record only a reference, date, request type and outcome in the clinic's restricted register; never in GitHub issues.
2. Verify identity proportionately. Do not ask for passwords, TOTP codes or unnecessarily broad identity documents. Confirm appointment ownership before access or amendment.
3. Explain what will be changed, retained or refused and the applicable reason. Obtain approval before production edits or exports. Send any export through a restricted channel.
4. Use Clinic tools → Preview retention report for read-only aggregate counts. Confirm actual final status time and legal/unresolved/pending exceptions. The former destructive POST rejects requests. Handle verified account deletion separately through the approved clinic procedure; obtain explicit authorization before any data action.
5. Review associated user records, Google identifiers, push subscriptions, delivery records and backup expiry separately. Deleting a live appointment does not remove it from existing encrypted backups. Record approved exceptions and the eventual backup-expiry plan.

## Recovery inventory — check privately

| Material | Recovery requirement |
| --- | --- |
| Encrypted SQL/archive | Independent readable copy, verified checksum, matching migration/configuration revision. |
| Archive passphrase | Kept privately and separately from the encrypted file; never pasted into chat or a shell transcript. |
| Production PASSWORD_PEPPER | Preserve the original value. Changing it invalidates existing doctor password verification. Portable pepper recovery passed in the recorded drill. |
| Production TOTP_KEY | Preserve the original wrapping key. Replacing it prevents existing TOTP seed decryption. Recorded backup drill verified TOTP decryption. |
| Google OAuth credentials | Record secure vault entry and administrative recovery access; verify the production redirect configuration after recovery. |
| VAPID key pair and subject | Recover the original pair. Replacing it affects existing device subscriptions. |
| Turnstile credentials | Record secure vault entry and approved hostname configuration. |
| Other Worker bindings | Include verification metadata and non-secret configuration. Current secret names are documented in deployment configuration guides; verify the complete inventory privately against the live account. |
| Account access | Recover Cloudflare, GitHub and Google administration independently of the primary computer. Keep their recovery codes outside the repository. |

Do not export cloud-only secrets to source files to complete this checklist. An existing secret binding's name is not proof that a recoverable copy exists. The owner has manually verified recovery-key restoration complete; Codex did not perform a new drill. Any future independent drill needs private operator input; do not rotate keys as a substitute for recovery.

## Backup schedule and incident response

The owner must approve backup frequency, acceptable data loss (RPO), restoration time target (RTO), backup retention and the responsible operator. These are not currently measured service guarantees. Include backups before schema changes and authorized bulk deletion. Review the age and verification receipt of the newest backup routinely.

For an incident, preserve minimal evidence in restricted storage, identify affected accounts/records, contain access using an approved procedure, and involve the clinic owner and appropriate security/privacy adviser. Assess notification duties using current applicable requirements. Restore first into isolation; compare schema and data, verify credentials/TOTP and appointment conflict guards, and approve any production cutover separately. Do not publish diagnostic logs containing patient details.

## Remaining manual checks

- OAuth review updated 19 December 2026: a private local identifier match plus exact production origin/callback identified the production-configured client. Audience is External / Testing; Publish app is now enabled after the approved Branding URL save. Direct live Worker secret-binding equality was not re-read. The three approved links are saved; Publish, any submission and scope changes remain approval-gated; see [OAuth audience review](OAUTH_AUDIENCE_REVIEW.md). Only the three approved Branding URLs were saved; no Publish or review submission occurred.
- Both profiles, photos, experience and specialization are owner-manually verified complete. Independent credential/image-rights certification is not claimed; it is distinct from the completed clinic-content check.
- Android/PWA installation, offline behavior and the owner's completed device checks, including Android push, are complete. Only additional unreported scenarios (such as iOS, exact browser versions, closed-tab cases or a comprehensive accessibility review) remain unspecified; do not reopen completed checks.
- Fresh Search Console follow-up (19 December 2026): valid robots/sitemap HTTP 200/XML, all 14 self-canonicals and private noindex checks passed. Google sitemap live fetch Successful; one resubmission accepted, but processing still Couldn't fetch / 0 discovered. Individual URL Inspection confirmed **1 indexed (/en), 13 not indexed (URL is unknown to Google)**. Aggregate Page indexing report remains processing. One /hi request hit daily quota; further requests stopped. No concrete code/config defect established and no deployment performed. See [dated evidence](SEARCH_CONSOLE_STATUS.md).
- Idle session expiry, revoke-all sessions and the password KDF work factor are review items, not implemented changes. Test Workers feasibility and preserve existing credentials before changing authentication.

See [deployment status](DEPLOYMENT_STATUS.md), [security guide](SECURITY_GUIDE.md) and [backup procedure](BACKUP_AND_RESTORE.md).

Latest approved Terms/Google update (19 December 2026): bilingual Terms were deployed from `2ffa66a` and checked live; existing Privacy Policy and D1 records are unchanged. Only the three approved Branding URLs were saved/reopened. Audience remains External / Testing; Publish app is enabled, and publication/review/scopes still require separate approval. See [current evidence](OAUTH_AUDIENCE_REVIEW.md).

## Subsequent approved retention policy and local preparation

The owner/doctor supplied exact account/appointment retention, request-handling and backup targets on 19 December 2026. See [approved details and implementation limits](RETENTION_IMPLEMENTATION.md); the earlier placeholder templates are historical reference material. The responsible backup operator is the clinic owner/doctor. The previous 30-day target was superseded by approved routine-rotation wording; fixed backup expiry is not promised and no rotation automation was authorized. Local preparation does not purge records/backups or deploy. OAuth Audience was observed as External / In production in the preceding approved Publish app action; no new Google inspection/change was performed here.
