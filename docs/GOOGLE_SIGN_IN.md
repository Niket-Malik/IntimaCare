# Configure Google Sign-In

Google Sign-In is for patients. The doctor continues to use the separate Doctor sign in page and TOTP. Guest appointments use the existing booking form.

## Existing deployment audience review — 19 December 2026

The inspected production-configured Web client is External / **Testing**. Publish app is disabled and Google directs the operator to complete Branding. Homepage, privacy-policy and terms links are blank; support/developer contacts and the current Pages authorized domain are configured. Observed client origin and redirect URI match the production site. The private local client reference matched in memory; the live Worker secret value was not exported, so direct equality to that binding remains unverified. See [full evidence and proposed corrections](OAUTH_AUDIENCE_REVIEW.md).

No Console setting, client/callback/credential, live site, login flow or database record was changed. No login test, publish/review submission, commit, push or deployment was performed. Owner approval is needed before completing Branding and reviewing basic-scope declarations, then rechecking Audience/Verification Center. Current identity-only scopes can permit sign-in during Testing; successful login is not publishing evidence. The setup commands below are reference instructions, not actions to repeat on the existing deployment.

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

The owner subsequently approved expanded bilingual Terms for the local existing Terms section only. This does not approve saving Google Branding URLs, publishing the app or deploying the Terms. See [Terms implementation boundaries](TERMS_OF_USE.md); current production/Google status is not inferred from local content approval.

Subsequent approval permits the Terms source rollout and, after live verification, saving only the checked Homepage, Privacy and Terms Branding URLs. Scope changes, Publish and verification submission remain excluded. See [current OAuth action record](OAUTH_AUDIENCE_REVIEW.md) for observed results.
