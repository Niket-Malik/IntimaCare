# Doctor and patient Web Push

See [production polish](PRODUCTION_POLISH.md#push-and-icon-behavior) for origin tracking, duplicate delivery evidence and safe retired-origin device cleanup.

## Custom-domain cutover

The production origin is now `https://intimayucare.com`. Browser cookies, service workers, notification permissions, installations and push subscriptions are origin-specific. Sign in at the new host, install its PWA if desired, enable device notifications again and test delivery. Existing VAPID keys and subscriptions were preserved; old-origin deliveries may still reach old subscriptions. New-origin service-worker registration was verified, while real device delivery remains a manual check.

The doctor dashboard includes **Enable Notifications**, per-device subscription and browser permission status, **Disable device notifications**, and **Send Test Notification**. Each device signs in with the same doctor account and subscribes separately.

New pending requests create delivery records for all subscribed doctor endpoints in the same D1 transaction as the appointment. The Worker starts sending immediately after the booking response is prepared. Guest and signed-in patient requests follow the same path. Accepting or declining a request creates delivery records for that patient's subscribed devices. Push service acceptance and operating-system display are separate outcomes.

Payloads are encrypted with aes128gcm through the MIT-licensed `@block65/webcrypto-web-push` package. VAPID signs outgoing requests. Notifications contain generic text, language and an internal appointment reference. They omit patient names, phone numbers and medical information.

## Generate VAPID keys

Run once from a private terminal.

```powershell
node scripts/vapid.mjs
```

Copy the printed values into the ignored local `.dev.vars` file. Keep the same key pair across restarts.

```dotenv
VAPID_PUBLIC=<printed VAPID_PUBLIC>
VAPID_PRIVATE=<printed VAPID_PRIVATE>
VAPID_SUBJECT=mailto:your-clinic-contact@example.com
```

The subject must be your real monitored contact address or an HTTPS contact URL before launch. The example above is a placeholder.

## Local setup

1. Run `npm ci`, `npm run db:local`, and `npm start`.
2. Open `http://localhost:8787/en/doctor-login` or `http://localhost:8787/hi/doctor-login`. Use the existing doctor credentials and TOTP.
3. On Overview or Clinic tools, select Enable Notifications and allow permission. Confirm that the device is subscribed.
4. Select Send Test Notification. An accepted result means the provider accepted the encrypted request. Check that the OS displays it.
5. Submit a dummy guest booking from a different browser or private window. Confirm the notification opens that request, then accept or decline it.
6. Sign out, click another notification, complete password and TOTP, and confirm the requested appointment opens.
7. Subscribe a dummy patient device, make a request, and verify acceptance and rejection updates. The patient's appointment history also shows decisions.

Localhost and 127.0.0.1 have separate cookies, permissions and subscriptions. Use one hostname consistently. Provider delivery still needs an internet connection. Existing patient subscriptions saved before encryption keys were stored must be enabled again in the patient portal.

## Existing production setup

The production Worker `intimacare-backend` already has `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT` and the existing D1 push tables (migration 0005 applied). The Phase 2 release preserves all keys and subscriptions. Keep `PUBLIC_ORIGIN=https://intimayucare.com` and `LOCAL_DEV` unset. No key regeneration, migration or real push test is required for this release. If authorized separately, use `npx wrangler secret put <NAME> --config wrangler.backend.jsonc` on the intended Worker; keep private recovery copies and follow the [release guide](DEPLOYMENT_GUIDE.md). Rotation requires device re-subscription.

Android/iPhone re-enablement and actual delivery after redesign are specifically deferred to the owner. Prior delivery evidence was recorded on the earlier site; local test fixtures are not physical-device results.

The Doctor Dashboard and appointment APIs require a doctor session. Notification links use an opaque appointment reference in the URL fragment. The browser carries the fragment through the sign-in redirect, and successful password plus TOTP sign-in opens the referenced appointment. Each appointment is loaded through the authorized API before displaying its details.

## Devices and permissions

- Windows Chrome and Edge and Android browsers can subscribe when their PushManager API is available. Installation is optional on supported desktop and Android browsers.
- On compatible iPhone and iPad versions, use Share, Add to Home Screen, open the installed app, sign in, then select Enable Notifications.
- If permission is blocked, enable it in browser or OS settings and return to the dashboard. Subscribe independently on every device.
- The device must allow notifications and background browser activity. Focus modes, battery restrictions, browser shutdown and network conditions can delay or suppress delivery.

[Apple home-screen Web Push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) · [Browser notification permissions](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API)

## Delivery failures and duplicate protection

### Patient Account subscription checks

The Account page requests permission only from the Enable button, waits up to 12 seconds for the service worker, checks the configured public key and any existing subscription key, and registers the subscription through authenticated `PUT /api/push`. It reads `POST /api/push/status` again before showing success. A browser subscription by itself does not mean this patient is subscribed in D1. Loading appointment history no longer attempts to register a push subscription, so a push failure cannot block history. Permission and D1 registration are checked again when the app returns to the foreground, so a suspended installed app does not keep relying on its initial subscription state.

A subscription endpoint belongs to one account. A doctor and patient sharing the same browser profile cannot claim each other's endpoint. The API returns `409 pushAccountConflict`, including an ownership race during insertion, and leaves the existing subscription intact. Use a separate browser profile or browser for the second account. Keys and existing account records must not be reset to work around this conflict.

Denied or dismissed permissions, unsupported browsers, missing configuration, worker startup timeout, invalid or mismatched keys, browser push-service failure, connectivity failure and server storage failure have separate Hindi and English guidance. An unsuccessful registration does not display success. New browser registrations are unsubscribed if storage fails; existing registrations are preserved. A failed initial status lookup can be retried from Enable without disabling booking or account history.

Operation results use a shared toast below the sticky header with success, error or information styling, a labelled close button and a five-second timeout. Loading indicators and field validation remain in place. Device permission and subscription status remain visible in Notifications after the toast closes.

The user reported that the browser succeeds and only the installed Android app fails. The screenshot's generic message alone cannot identify its original network or native browser error. The previous patient implementation explicitly converted a dismissed/denied permission into `unavailable`, attempted to register any existing browser subscription on every Account-page load, and did not refresh a suspended app's subscription state. These code paths are corrected and covered by isolated tests. Account HTML is fetched from the network, API responses are not cached by the service worker, and fingerprinted assets are cached; a still-open app nevertheless keeps its running JavaScript until reopened. No caches, registrations or keys are purged by this fix.

If the installed app reports blocked permission, check Android App info → Notifications for IntimaYucare and its browser, then reopen the app and select Enable. The app displays this guidance specifically for denied registration in Android standalone mode. [Chrome's WebAPK documentation](https://web.dev/articles/webapks) explains runtime permission requests and shared browser-profile storage. Standalone-mode browser tests simulate app lifecycle and permission behavior; they do not establish the production device's exact failure or constitute a physical Android/PWA retest.

### Permission allowed but registration fails

Browser permission and a push-service subscription are separate. In Brave, open `brave://settings/privacy`, enable **Use Google services for push messaging**, and use **Relaunch**. Return to the doctor dashboard and select Enable Notifications. A native `AbortError: Registration failed - push service error` happens before `PUT /api/push`; changing D1 or regenerating VAPID keys cannot repair a disabled browser transport. If the setting is already enabled, check internet connectivity and the browser's push service status. IntimaYucare displays translated guidance for native push registration failures separately from API errors.

[Brave's push messaging setting](https://support.brave.app/hc/en-us/articles/360017989132-How-do-I-change-my-Privacy-Settings)

Local verification on Windows Brave confirmed this failure with the transport disabled. After enabling it and relaunching, the existing key pair registered successfully: the API returned 200, D1 stored one subscription, the provider accepted the test with HTTP 201, Brave recorded receipt, and `ServiceWorkerRegistration.getNotifications()` returned the expected test notification. The `.dev.vars` file, doctor account and TOTP data, appointments, and clinic content matched their pre-test hashes.

A unique event and endpoint pair prevents duplicate delivery records. A guarded update claims a pending record before sending. HTTP 404 or 410 removes an expired endpoint. Other HTTP errors and network timeouts mark the delivery failed. Automatic resending is deliberately avoided after an uncertain network outcome because the provider may already have accepted it. Booking and decision responses succeed independently of push transport failures. Test notifications report provider acceptance, and dashboard history remains available.

For operational inspection, a Cloudflare operator can query aggregate delivery state without patient details.

```powershell
npx wrangler d1 execute DB --remote --command "SELECT kind,state,COUNT(*) AS total FROM push_deliveries GROUP BY kind,state"
```

A sending record can remain after a Worker interruption. The request remains in the doctor's dashboard. A push service acceptance response does not guarantee a displayed alert. This free-plan implementation makes immediate best-effort attempts and cannot promise instant delivery during outages or quota exhaustion.

## Verification performed and remaining live checks

Automated tests register and remove subscriptions, check browser permission handling, decrypt actual outgoing Web Push payloads and validate VAPID signatures in the test provider, verify guest and authenticated triggers and duplicate suppression, remove an expired endpoint, and test the doctor notification target through password and TOTP. Service-worker tests exercise push and notification-click events without an open tab context.

The owner confirmed Windows/Android production delivery and correct link navigation, and subsequently confirmed successful installed Android patient-app notification enabling after the fix. The latest owner instruction also explicitly marks Android/PWA installation, offline behavior and their completed device checks, including Android push delivery, complete by manual verification. Codex did not independently repeat them, and they need not be repeated merely for this report. No exact browser versions, additional closed-tab/denied-permission scenarios or iOS delivery are inferred where not reported. See [current deployment status](DEPLOYMENT_STATUS.md).

## Booking confirmation summary

The 19 December 2026 release adds this summary. Only signed-in booking confirmation includes the read-only notification summary. It reads browser permission and the existing service-worker subscription; an existing endpoint is checked against authenticated `POST /api/push/status` before an enabled state is shown. Browser permission alone does not prove account registration. Disabled devices get a link to the existing localized Account Notifications section; failed lookups remain unknown. No permission request, endpoint registration/removal, delivery change or new route is introduced. Guest confirmation does not mount this summary or make its status requests. Existing Account enable/disable controls are unchanged.
