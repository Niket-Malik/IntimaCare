# Testing and troubleshooting

Use isolated fixtures. Build before browser and gateway checks.

```powershell
npm ci
npm run typecheck
npm test
npm run build
npm run test:gateway
npx playwright install chromium
npm run test:e2e
```

E2E uses isolated D1, synthetic Google identities and encrypted push fixtures. Coverage includes authentication, doctor TOTP, appointments and overlap prevention, audit and retention, bilingual editing, notification permission/delivery/idempotency, foreign-origin rejection, metadata, responsive layouts and accessibility. Run targeted Vitest or Playwright specs for focused changes. GitHub Verify runs checks without deploying. Troubleshooting: [installation](INSTALLATION.md), [PWA and push](PUSH_NOTIFICATIONS.md), [deployment](DEPLOYMENT_GUIDE.md). Actual device and Google processing evidence is tracked in [Project status](PROJECT_STATUS.md).
