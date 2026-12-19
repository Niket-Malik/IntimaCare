# Configure Google Sign-In

## Google Branding privacy release — preparation

The owner explicitly narrowed this task to branding and approved publishing the Google Sign-In disclosure. Backup restoration, destination discovery and rotation are excluded; the latest non-fixed backup wording supersedes the previous fixed-expiry requirement for this branding task. Existing unrelated privacy text and other legal sections are retained. No patient/appointment records, OAuth credentials or database schema are changed. Pending local retention/completion work is excluded from this release.

Fresh read-only Google checks confirmed the existing account has project Owner (Legacy) and Search Console Settings says “You are a verified owner” for the exact Pages URL property. The account identities matched privately; no identifiers, IAM grants or Search Console ownership changes were made. Google Console actions/results will be recorded after they occur.


Google Sign-In is for patients. The doctor continues to use the separate Doctor sign in page and TOTP. Guest appointments use the existing booking form.

## Existing deployment audience review — 19 December 2026

The inspected production-configured Web client remains External / **Testing**. Approved Homepage/Privacy/Terms URLs have been saved and persisted in Branding after live bilingual Terms verification. Publish app is now enabled but was not clicked. Verification Center says verification is not required because of Testing; this is not proof of published-brand approval. Exact production origin/callback and existing credentials were preserved. See [full evidence and identification limits](OAUTH_AUDIENCE_REVIEW.md).

Only the three explicitly approved Branding URLs changed; no scope/client/callback/credential, login test or database write occurred. The Terms source was committed/pushed/deployed under separate owner approval. Publishing and verification submissions still require separate approval. Setup commands below are reference instructions, not steps to repeat on the existing deployment.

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

The initial local-only Terms approval was followed by explicit rollout and Branding-URL-save approval. Those actions are now complete; Publish and verification submission remain excluded. See [Terms implementation](TERMS_OF_USE.md).

See [current OAuth action record](OAUTH_AUDIENCE_REVIEW.md) for persisted URLs, Testing state and exact remaining approval.

## Basic scope declaration — 19 December 2026

The existing Google identity scopes were declared in Data Access using the Console’s equivalent userinfo.email/userinfo.profile entries plus openid. Google confirmed “Data access changes saved!”; only these three non-sensitive identity entries appeared and sensitive/restricted lists remained empty. Runtime scopes/client/credentials are unchanged.
