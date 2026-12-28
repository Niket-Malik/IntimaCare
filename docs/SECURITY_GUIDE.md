# Security and privacy

IntimaYucare production uses only `https://intimayucare.com`. The Pages service binding reaches a private Worker; unconfigured origins fail closed. Preserve all current secret names, TOTP wrapping material, password pepper, VAPID keys, session cookie identifiers and D1 data.

Doctor password authentication uses native Web Crypto, per-password salts and a separately stored production HMAC pepper. PBKDF2-SHA256 uses 100,000 iterations for the current hosted Workers cap. This work factor is below the general OWASP PBKDF2 recommendation. Confirm cloud CPU viability and revisit the KDF during security review and when the runtime permits a stronger work factor. Preserve the production pepper in a separate recovery vault. Changing it without a migration invalidates the doctor’s stored password. [Workers cap discussion](https://github.com/cloudflare/workerd/pull/7550) · [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

- Sessions are opaque, hashed in D1, and use HttpOnly, Secure, SameSite cookies in HTTPS deployments. Patient sessions last seven days and doctor sessions eight hours.
- Doctor sign-in uses TOTP with replay prevention and hashed one-use recovery codes. The TOTP key is encrypted with AES-GCM. Store recovery codes and the wrapping key securely.
- Exact-origin checks guard mutations. Guest access requires a 256-bit bearer secret passed in a URL fragment and posted over HTTPS. Server-side booking ownership checks protect histories and cancellation.
- Guest booking uses Turnstile outside local development. Account and request limits are stored in D1. Review abuse rates and upstream limits before launch.
- The application uses parameterized SQL, validated input and escaped HTML. CSP limits active content. Private portal routes are no-store, carry noindex directives, and are omitted from the sitemap. Web Push sends generic lock-screen text.
- Patient authentication uses Google OIDC. A verified Google subject identifies an existing patient account. Legacy email matches do not grant account access. [Google Sign-In configuration](#google-sign-in-configuration)
- Audit logs store actions, timestamps and internal identifiers. They omit patient contact information. Review D1 account access, export access and retention regularly.
- Photo URLs use HTTPS and load from the configured public source. Publish the verified image from a clinic-controlled host.


## Google Sign-In configuration

Production OAuth is External / In production. Consent name and Logo B are IntimaYucare; client display name is IntimaYucare Production. Origin `https://intimayucare.com`, callback `/api/auth/google/callback`; homepage `/en`, privacy `/en/privacy`, terms `/en/privacy#policy-1`. Basic scopes are `openid`, `email`, `profile`.

### Localhost

1. Create or select a project in the [Google Cloud Console](https://console.cloud.google.com/). Open **Google Auth Platform** and configure **Branding**, **Audience**, and **Data Access**. For an external testing app, add the Google accounts you will use under **Test users**. Request only `openid`, `email`, and `profile`.
2. In **Clients**, create a **Web application** OAuth client. Add `http://localhost:8787/api/auth/google/callback` under **Authorized redirect URIs**. If you use `127.0.0.1`, also add `http://127.0.0.1:8787/api/auth/google/callback`. Use exactly one hostname for the duration of a login attempt.
3. Add the following entries to the ignored `.dev.vars` file. Use the values from the Web application client.

   ```dotenv
   GOOGLE_CLIENT_ID=your-local-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-local-client-secret
   ```

4. Run the local migration and start the app.

   ```powershell
   npm ci
   npm run db:local
   npm start
   ```

5. Open `http://localhost:8787/en/login` or `http://localhost:8787/hi/login`. Use **Continue with Google** with a test user. Check that the first login opens the patient portal. Sign out and repeat to verify the same account and history. Test guest booking and doctor sign-in separately.

The app uses server redirects and therefore only needs authorized redirect URIs for this flow. If you change the local port, register the matching redirect URI. Keep credentials out of source control and client-side code. [Google OpenID Connect setup](https://developers.google.com/identity/openid-connect/openid-connect) · [Google web-server OAuth guide](https://developers.google.com/identity/protocols/oauth2/web-server)

### Production configuration

- Keep `PUBLIC_ORIGIN=https://intimayucare.com` in `wrangler.backend.jsonc` and `pages/wrangler.jsonc`. Keep existing `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the private Worker. The production client and current exact callback were already configured. Keep existing credentials.
- If an explicitly authorized future secret replacement is required, target the private Worker with `npx wrangler secret put GOOGLE_CLIENT_ID --config wrangler.backend.jsonc` or `npx wrangler secret put GOOGLE_CLIENT_SECRET --config wrangler.backend.jsonc`. Do not use root default deployment configuration for production secrets. This is a reference command only.
- Use `/en/login` or `/hi/login` for patients, `/en/doctor-login` or `/hi/doctor-login` for the single doctor. Account history remains at `/en/portal` or `/hi/portal`. No new account-linking flow or migration is needed. Preserve existing cookies and D1 subjects.

### Patient records

Patients who already signed in with a linked Google identity can keep using that Google account to access their appointment history. Legacy records without a Google identity stay in D1. An email match alone gives no access to a legacy record. Patients can contact the clinic about earlier appointments.

### Server verification

The Worker uses OAuth authorization code flow with PKCE S256, expiring single-use state bound to an HttpOnly browser cookie, and an OIDC nonce. It exchanges the code at Google’s token endpoint and verifies the ID token against Google’s signing keys, issuer, audience, authorized party when present, expiry, issuance time, nonce, and verified-email claim. Returning patients are matched by the verified Google subject. Google access tokens and ID tokens are kept out of app sessions and persistent storage. [Google ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

## Retention and deletion

- Clinic identity for current website: IntimaYucare. Privacy requests use the existing Contact page phone/WhatsApp; do not invent a legal entity.
- Google-linked account data is retained while the account is active. Verified deletion requests have a 30-calendar-day action target, subject to necessary pending-appointment, unresolved complaint/dispute or applicable legal exceptions. Acknowledge within seven working days. Verify via registered email/phone or the guest private link; never request passwords/TOTP.
- Completed, declined and cancelled appointments have a twelve-calendar-month period measured from the actual recorded final-status time. Pending and accepted appointments have no retention clock. Do not infer completion or backfill legacy dates.
- The clinic owner/doctor is the responsible backup operator. Current approved policy: encrypted backups are for recovery and deleted information may remain until the backup is replaced or removed during routine rotation. No fixed backup expiry is promised.
- Necessary exception records must remain on legal hold or unresolved-issue hold. Related pending/accepted appointments are also excluded by the report, matching the signed-in patient ID or booking phone. This is conservative exclusion, not proof that every clinic dispute has been recorded.

## Additive lifecycle implementation

Migration `0007_appointment_retention.sql` creates an empty `appointment_lifecycle` table, an effective `appointment_records` view, an index and a future-transition trigger. It does not rewrite, delete or backfill existing appointment/user rows. Migration 0007 is applied in production.

The original appointment table retains its existing state constraint, foreign keys, booking conflict protection and notification triggers. A separate explicit completion record supplies `completed_at` and `final_status_at`. All patient/guest/doctor appointment reads and filters use the shared view, which exposes `completed` only when an accepted appointment has explicit completion metadata. The underlying accepted reservation stays intact; completion does not free an appointment slot or resend acceptance push notifications.

Only an authorized doctor can confirm **Mark as completed** on an accepted appointment. The server records the action time, rejects repeated/invalid completion and subsequent cancellation, and logs the action. It never automatically marks appointments completed or assumes that an old accepted visit occurred. Both language labels, patient status labels, calendar and filters recognize completed.

Future actual transitions to declined/cancelled record their transition time through the database trigger, including guest/patient cancellation. Holds are preserved. Existing final records have no lifecycle date and are excluded from eligibility. Doctor review of a legacy final record needs reliable evidence of its actual final date and a separately reviewed workflow; the system supplies no inferred-date or bulk-backfill operation.

Doctor-only hold checkboxes record legal retention and unresolved complaint/dispute flags. Patching one flag preserves the other, including under simultaneous updates. These flags are omitted from patient/guest responses. Removing a hold must follow the clinic's documented exception review.

## Appointment dry run

Doctor Dashboard → Clinic tools → **Preview retention report** calls `GET /api/doctor/retention`. It performs SELECTs only and returns counts with `removed: 0`, never names, phones or record identifiers. It classifies active, legal hold, unresolved issue, related active appointment, unreviewed legacy, not yet due and eligible-for-review records. Eligibility is twelve calendar months after the recorded final time, clamping leap day to the last valid day. Eligibility is not deletion authorization.

The report reads at most 10,000 records per request, in batches, and explicitly marks a partial report. A partial report is not a complete clinic inventory. Concurrent changes may affect aggregate counts; this is not a locked purge manifest. The retention POST endpoint rejects destructive requests; the dashboard offers a read-only preview. No automatic appointment cleanup is configured.

Before any eventual cleanup: verify the actual final date, check each exception, review identity-linked and guest-linked records, obtain the required deletion authorization, and verify a replacement encrypted backup and appropriate rotation review. Never run the old date-based purge as a substitute. Account deletion, Google identifiers, sessions, push subscriptions and backups need their own reviewed erasure procedure; an appointment report does not implement whole-account erasure.


## Operational security

Review data access, security and privacy obligations with a qualified adviser. Maintain the approved clinic privacy-request and deletion procedures, consent version and incident response. Keep encrypted backups and wrapping secrets in separate secure storage. See [backup and recovery](BACKUP_AND_RESTORE.md).

## Website terms

The bilingual Terms and Privacy Policy are published at `/en/privacy` and `/hi/privacy` on the production origin. Appointment requests require clinic confirmation; cancellation is available subject to the displayed workflow. Guest private links allow access and cancellation. Contact details are available through the Contact page. The clinic manages the approved privacy requests and policy details.
