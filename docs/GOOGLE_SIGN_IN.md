# IntimaYucare patient Google Sign-In

See [production polish](PRODUCTION_POLISH.md#external-and-deferred-work) for current branding follow-up; consent branding and OAuth client identifiers are separate.

The production Web OAuth client is configured for `https://intimayucare.com` with callback `https://intimayucare.com/api/auth/google/callback`. Doctor password/TOTP authentication is separate. Guest booking remains available. Audience was External / In production at the last recorded Console observation. Basic scopes remain `openid`, `email`, `profile`. The current homepage, Privacy and Terms URLs are `https://intimayucare.com/en`, `https://intimayucare.com/en/privacy`, and `https://intimayucare.com/en/privacy#policy-1`. Google updated the ongoing Branding review during Phase 1. The previous consent-screen name/icon and Google approval status need owner follow-up after the redesigned website; no Console edit, review submission, scope or credential change was performed during Phase 2 release. See [OAuth evidence](OAUTH_AUDIENCE_REVIEW.md) and [current status](DEPLOYMENT_STATUS.md).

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

## Existing production configuration

- Keep `PUBLIC_ORIGIN=https://intimayucare.com` in `wrangler.backend.jsonc` and `pages/wrangler.jsonc`. Keep existing `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the private Worker. The production client and current exact callback were already configured. Never regenerate credentials just for a design release.
- If an explicitly authorized future secret replacement is required, target the private Worker with `npx wrangler secret put GOOGLE_CLIENT_ID --config wrangler.backend.jsonc` or `npx wrangler secret put GOOGLE_CLIENT_SECRET --config wrangler.backend.jsonc`. Do not use root default deployment configuration for production secrets. This is a reference command only.
- Actual post-Phase 2 patient Google login and doctor password/TOTP are deferred to the owner. Use `/en/login` or `/hi/login` for patients, `/en/doctor-login` or `/hi/doctor-login` for the single doctor. Account history remains at `/en/portal` or `/hi/portal`. No new account-linking flow or migration is needed. Preserve existing cookies and D1 subjects.

## Existing patient records

Patients who already signed in with a linked Google identity can keep using that Google account to access their appointment history. Legacy records without a Google identity stay in D1. An email match alone gives no access to a legacy record. Patients can contact the clinic about earlier appointments.

## What the server verifies

The Worker uses OAuth authorization code flow with PKCE S256, expiring single-use state bound to an HttpOnly browser cookie, and an OIDC nonce. It exchanges the code at Google’s token endpoint and verifies the ID token against Google’s signing keys, issuer, audience, authorized party when present, expiry, issuance time, nonce, and verified-email claim. Returning patients are matched by the verified Google subject. Google access tokens and ID tokens are kept out of app sessions and persistent storage. [Google ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
