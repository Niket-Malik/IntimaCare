# Install IntimaYucare

Production: `https://intimayucare.com`. Install the IntimaYucare PWA from the supported browser menu on Android/desktop or Add to Home Screen on compatible iOS. The deployed icon uses approved Logo B. Account and device verification after redesign is deferred to the owner. Production deployment uses the separate [Pages/Worker procedure](DEPLOYMENT_GUIDE.md).

1. Install Node.js 24, npm and Git. Open PowerShell in the repository (`Niket-Malik/IntimaYucare`). Copy `.dev.vars.example` to ignored `.dev.vars` for local test configuration only; keep production credentials in the existing Worker. See `.env.example` for variable names, not credentials.
2. Run `npm ci` and `npm run db:local`. The D1 migration creates a database under the ignored `.wrangler` directory.
3. Run `npm start`. Visit `http://localhost:8787/en` or `http://localhost:8787/hi`.
4. After frontend changes, run `npm run build` again. Wrangler watches Worker code. Keep one server running per local database.
5. For local doctor setup, generate a random key with the command below and put it in `.dev.vars` as `BOOTSTRAP_KEY=<generated value>`. Restart Wrangler. Open `/en/setup`, enter the key, a dummy email and a unique password. Add the displayed base32 key as a time-based entry in an authenticator. Enter its current code and save the recovery codes securely. Wait for a fresh code before signing in at `/en/doctor-login` or `/hi/doctor-login`. Once the doctor account exists, setup redirects to doctor sign-in. Retain the local bootstrap key for local authenticator decryption or set a separate `TOTP_KEY` from the beginning.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For a database with no doctor, the above steps create the sole doctor account. Configure [Google Sign-In](GOOGLE_SIGN_IN.md) before testing patient sign-in. Use dummy data for Google sign-in and guest booking. Local mode uses loopback-only cookies and bypasses Turnstile when no Turnstile secret is present. Use one hostname consistently. `localhost` and `127.0.0.1` have separate cookies and origins.

Run `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium`, and `npm run test:e2e`. Playwright uses a fresh in-memory D1 database and an isolated Google OAuth fixture.

If Wrangler reports a port conflict, use `npm run dev -- --port 8788`. If a route returns temporary unavailability, confirm the migration and build succeeded and restart Wrangler. Use dummy data in development.

The exact default Demo notice is hidden only in explicit loopback development, without altering D1 or production/custom notices. See [local display behavior](LOCAL_DEVELOPMENT.md). Men/Women/Couples defaults and legacy compatibility are described in [categorized services](SERVICE_CATEGORIES.md).
