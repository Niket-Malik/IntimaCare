# IntimaYucare production release and rollback

See [Project status](PROJECT_STATUS.md) for current release evidence.

Production is the existing Cloudflare Pages gateway at `https://intimayucare.com`, with `intimacare-clinic` forwarding via `BACKEND` to `intimacare-backend`. The backend binds D1 `intimacare` as `DB` and Vite `dist` as `ASSETS`. Keep these identifiers and existing secrets. [Current release evidence](PROJECT_STATUS.md).

## Approved release procedure

1. Review the branch, exact source commit, Git status and remote main. Confirm the owner approved the release and the existing recovery tag is reachable. Save the current successful Pages deployment ID and active Worker version privately or in the release record. Verify D1 identity, migrations and compatibility with rollback. A documentation-only change does not require a cloud deployment.
2. For source changes, use the GitHub Verify workflow or local `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:gateway`, `npm run test:e2e` (build before browser tests). Preserve already-passing evidence for unchanged source. Use only isolated dummy data. Check rollback availability before production deployment.
3. Fast-forward or merge reviewed source into `main`, push without rewriting history, and obtain the exact release SHA. Keep automatic production deployment disabled. Verify production bindings and required runtime settings before uploading. Do not provision new resources for an existing release. An actual schema change requires its own reviewed migration and recovery plan.
4. Build and publish the existing Worker. Preserve configured variables and secret bindings, keep `LOCAL_DEV` unset and the private Worker without public routes.

```powershell
npm run build
npx wrangler deploy --config wrangler.backend.jsonc --keep-vars
```

5. The gateway is a separate component. When it changes, run the approved-build guard with the release SHA, then use the existing production Pages project. Do this from the repository root in PowerShell (the `pages` directory is the Pages configuration root).

```powershell
$releaseCommit = (git rev-parse HEAD).Trim()
$env:CF_PAGES_COMMIT_SHA = $releaseCommit
$env:INTIMACARE_APPROVED_SHA = $releaseCommit
npm run build:pages:approved
Push-Location pages
try { npx wrangler pages deploy dist --project-name intimacare-clinic --branch main --commit-hash $releaseCommit }
finally { Pop-Location }
```

The SHA values are set only for an explicitly approved release. Clear the shell-specific approval values after use. Never upload environment files, database exports, credentials or backups. The build output for Pages is just the gateway, not the frontend. Worker assets serve the frontend.

6. Verify Pages and Worker deployment metadata, unchanged D1 binding/identity and essential live responses for English/Hindi, login pages, protected redirects, branding, assets and sitemap/noindex. Keep real booking/authentication/device tests separately authorized. Document resulting IDs and results in [Project status](PROJECT_STATUS.md).

## Rollback readiness and action

The immediate gateway rollback target is Pages `c0e82474-5fa4-4394-bea3-cb5339723ef0`; Worker `593f74c8-96f8-4beb-b94f-ae0199ea69a0` remains active. For recovery of an earlier Worker change, version `03da34a7-c74d-47a7-bbb3-6854c6e73daf` remains available. Preserve Git recovery tags and previous deployment references.

Only if an actual release failure requires authorized rollback:

1. Recheck both recovery targets exist and the database schema remains compatible. Pause conflicting deployments. Do not reset or import D1 as part of a code rollback.
2. Roll back the Worker via `npx wrangler rollback 03da34a7-c74d-47a7-bbb3-6854c6e73daf --config wrangler.backend.jsonc`. Inspect target confirmation before accepting it. For the Pages project, go to Workers & Pages → `intimacare-clinic` → Deployments → find `c0e82474-5fa4-4394-bea3-cb5339723ef0` → actions → **Rollback to this deployment** and confirm. For gateway-only rollback, leave the Worker active; verify both references. The previous Pages deployment restores the retired hostname 421 rejection, so redeploy the 410 gate after correcting a rollback-triggering fault. [Worker rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) · [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/).
3. Keep DNS, OAuth callback, Turnstile host and the custom domain `intimayucare.com` unchanged. Verify public pages, assets, protected redirects and noindex again. New-or-old cached tabs may need reload after a version switch.
4. Create a separate recovery branch if source is needed: `git fetch origin --tags` then `git switch -c release-recovery 95fa302`. Never force-push main or delete the release history. Reconcile any fix via a reviewed commit.

A code rollback is distinct from D1 disaster recovery. [Backup and recovery guide](BACKUP_AND_RESTORE.md) documents verified archive limitations and Time Travel. A restore can erase intervening legitimate records and requires specific recovery authorization. No restore or actual rollback was exercised during release readiness inspection.


## Infrastructure boundary

The permanently retired generated hostname returns HTTP 410 Gone before any backend operation, with noindex and no-store and no redirect. Other unauthorized origins retain the existing rejection behavior (421 on the active gateway; closed previews return 503). The generated Pages hostname cannot be changed independently: [Cloudflare Pages limitations](https://developers.cloudflare.com/pages/platform/known-issues/). The apex DNS connection remains necessary. The Worker name is referenced in the Pages service binding; retain it unless continuity can be guaranteed. D1 database name and UUID are retained, as are existing bindings, secret names and persistence formats. See [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/).
