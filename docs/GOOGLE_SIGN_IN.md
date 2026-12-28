# Google Sign-In

Phase 2 branch: [approved redesign and release notes](PHASE_2_REDESIGN.md). The records below describe earlier production observations; the Phase 2 code still requires production release approval. Existing OAuth branding verification remains a separate Google process.

## Current production host — 27 December 2026

Use `https://intimayucare.com` and callback `https://intimayucare.com/api/auth/google/callback`. The existing production client was saved with these exact entries and the obsolete origin/callback removed. Branding homepage, privacy and Terms links and authorized domain use the new host. Google updated the ongoing review; new-origin ownership and live sign-in need confirmation. Credentials and scopes were preserved. The records below predate cutover. See [cutover](CUSTOM_DOMAIN_CUTOVER.md).

Google Sign-In is for patients; the existing doctor password/TOTP login is separate.

Updated 19 December 2026 from existing local Git objects and previously recorded Console/live/test evidence. This is a documentation-only reconciliation: no new test/build, Google/Cloudflare/live inspection, indexing request, booking, data change, Git commit/push or deployment was performed. Earlier checks are historical evidence, not fresh retests.

## Latest recorded Google status

- Audience: **External / In production**.
- Branding Homepage, Privacy and Terms URLs are saved; existing approved IntimaCare icon is saved.
- Only the existing basic identity scopes are declared: `openid`, email and profile (Console shows the equivalent userinfo.email/userinfo.profile names). Sensitive/restricted lists were empty. Runtime scopes and OAuth credentials were unchanged.
- Branding verification was successfully submitted after the owner personally completed the required questionnaire. Google confirmed **Your branding is currently under review** and that Trust and Safety received the form.
- Homepage ownership requirements are under review. The automated ownership finding was appealed with previously verified same-account project Owner and Search Console verified-owner evidence. No IAM or Search Console access was added.
- **Publish branding is not enabled in the latest recorded observation.** Review acceptance is not branding approval/publication.
- Google’s panel estimated a first email within 3–5 days and a review that could take up to 4–6 weeks. These estimates are not guarantees, deadlines or a newly checked current ETA. The panel said the last approved consent screen remains in use.

Previously saved URLs (before cutover): [Homepage](https://intimacare-clinic.pages.dev/en), [Privacy](https://intimacare-clinic.pages.dev/en/privacy), [Terms](https://intimacare-clinic.pages.dev/en/privacy#policy-1).

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

See [OAuth evidence and commit mapping](OAUTH_AUDIENCE_REVIEW.md). Setup commands below are reference procedures, not steps to repeat on this existing deployment.

## Localhost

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

## Production domain

1. In Google Auth Platform, configure the clinic's real name, support address, homepage, terms, privacy policy, and authorized domain. Complete the brand or app verification Google requests before publishing. Use a separate production OAuth client.
2. Add the exact production redirect URI under **Authorized redirect URIs**, for example `https://appointments.example.com/api/auth/google/callback`. If using the Workers hostname first, register its exact HTTPS URI too. Requests use the Worker’s current `PUBLIC_ORIGIN`.
3. On the production Worker, set `PUBLIC_ORIGIN` to the HTTPS origin without a trailing slash. Upload the client credentials as Worker secrets from a trusted terminal.

   ```powershell
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   ```

4. For an existing deployment, take an encrypted backup and announce the sign-in change. Apply the migration and deploy together in a maintenance window. The migration retires patient passwords and sessions, preserving patient records and appointment IDs.

   ```powershell
   npx wrangler d1 migrations apply DB --remote
   npm run deploy
   ```

5. Test with approved dummy accounts on the deployed host. Check first login, returning login, cancellation at Google, the secure session cookie, Hindi and English, and guest booking. Test the doctor’s existing password and TOTP.
6. When switching to a custom domain, register its callback first, update `PUBLIC_ORIGIN` during cutover, and retest. Remove old redirect URIs once the clinic retires the old hostname.

[Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Deployment guide](DEPLOYMENT_GUIDE.md)

## Existing patient records

Patients who already signed in with a linked Google identity can keep using that Google account to access their appointment history. Legacy records without a Google identity stay in D1. An email match alone gives no access to a legacy record. Patients can contact the clinic about earlier appointments.

## What the server verifies

The Worker uses OAuth authorization code flow with PKCE S256, expiring single-use state bound to an HttpOnly browser cookie, and an OIDC nonce. It exchanges the code at Google’s token endpoint and verifies the ID token against Google’s signing keys, issuer, audience, authorized party when present, expiry, issuance time, nonce, and verified-email claim. Returning patients are matched by the verified Google subject. Google access tokens and ID tokens are kept out of app sessions and persistent storage. [Google ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
