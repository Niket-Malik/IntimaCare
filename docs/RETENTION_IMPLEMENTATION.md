# Lifecycle and retention preview — approved non-destructive release

Current Phase 2 status: the non-destructive lifecycle/retention preview is already deployed in Phase 1; production migration 0007 was confirmed. No cleanup was enabled. Use the current [backup procedure](BACKUP_AND_RESTORE.md) and [deployment status](DEPLOYMENT_STATUS.md). Earlier local-only preparation and 30-day rotation planner notes are historical and are not instructions to purge backups or records.

## Historical scope decision — superseded for this full release

The owner later approved pushing/deploying all local changes. See the full-release approval section below. The earlier local-only restriction no longer applies to this approved release; no automatic cleanup or backup deletion is enabled.

Owner decision: backup-rotation automation and additional retention-cleanup implementation are not required / out of scope for the current work. Existing local preparation is preserved but is not a release requirement or Google Branding blocker. Do not run/publish/deploy it or purge records/backups under this documentation task. The live Privacy Policy commitments remain unchanged: recovery backups may retain deleted information until replacement/removal during routine rotation; there is no fixed backup-expiry promise. This scope decision does not cancel the clinic’s approved retention/deletion commitments.

OAuth is External / In production; the bilingual Google Privacy release is recorded live and final Branding submission is under review. Homepage ownership review/Publish branding remain with Google; no new Google check occurred here. [Current evidence and pending work](DEPLOYMENT_STATUS.md). Earlier preparation/status statements below are historical and must not override this section.


Owner/doctor instructions received 19 December 2026 authorize implementation and dry-run preparation, not purging existing patient/appointment records or backups. No production migration, configuration change, commit/push, deployment, Google edit or verification submission was performed for this preparation.

## Approved clinic policy and responsibilities

- Clinic identity for current website: IntimaYucare. Privacy requests use the existing Contact page phone/WhatsApp; do not invent a legal entity.
- Google-linked account data is retained while the account is active. Verified deletion requests have a 30-calendar-day action target, subject to necessary pending-appointment, unresolved complaint/dispute or applicable legal exceptions. Acknowledge within seven working days. Verify via registered email/phone or the guest private link; never request passwords/TOTP.
- Completed, declined and cancelled appointments have a twelve-calendar-month period measured from the actual recorded final-status time. Pending and accepted appointments have no retention clock. Do not infer completion or backfill legacy dates.
- The clinic owner/doctor is the responsible backup operator. Current approved policy: encrypted backups are for recovery and deleted information may remain until the backup is replaced or removed during routine rotation. The former 30-day target was proposed historically and is neither an active fixed-expiry commitment nor verified enforcement.
- Necessary exception records must remain on legal hold or unresolved-issue hold. Related pending/accepted appointments are also excluded by the report, matching the signed-in patient ID or booking phone. This is conservative exclusion, not proof that every clinic dispute has been recorded.

## Additive lifecycle implementation

Migration `0007_appointment_retention.sql` creates an empty `appointment_lifecycle` table, an effective `appointment_records` view, an index and a future-transition trigger. It does not rewrite, delete or backfill existing appointment/user rows. It was subsequently applied in the 19 December full release. Phase 2 preflight confirmed 0007 in production migration history. No further migration is needed.

The original appointment table retains its existing state constraint, foreign keys, booking conflict protection and notification triggers. A separate explicit completion record supplies `completed_at` and `final_status_at`. All patient/guest/doctor appointment reads and filters use the shared view, which exposes `completed` only when an accepted appointment has explicit completion metadata. The underlying accepted reservation stays intact; completion does not free an appointment slot or resend acceptance push notifications.

Only an authorized doctor can confirm **Mark as completed** on an accepted appointment. The server records the action time, rejects repeated/invalid completion and subsequent cancellation, and logs the action. It never automatically marks appointments completed or assumes that an old accepted visit occurred. Both language labels, patient status labels, calendar and filters recognize completed.

Future actual transitions to declined/cancelled record their transition time through the database trigger, including guest/patient cancellation. Holds are preserved. Existing final records have no lifecycle date and are excluded from eligibility. Doctor review of a legacy final record needs reliable evidence of its actual final date and a separately reviewed workflow; this release supplies no inferred-date or bulk-backfill operation.

Doctor-only hold checkboxes record legal retention and unresolved complaint/dispute flags. Patching one flag preserves the other, including under simultaneous updates. These flags are omitted from patient/guest responses. Removing a hold must follow the clinic's documented exception review.

## Appointment dry run

Doctor Dashboard → Clinic tools → **Preview retention report** calls `GET /api/doctor/retention`. It performs SELECTs only and returns counts with `removed: 0`, never names, phones or record identifiers. It classifies active, legal hold, unresolved issue, related active appointment, unreviewed legacy, not yet due and eligible-for-review records. Eligibility is twelve calendar months after the recorded final time, clamping leap day to the last valid day. Eligibility is not deletion authorization.

The report reads at most 10,000 records per request, in batches, and explicitly marks a partial report. A partial report is not a complete clinic inventory. Concurrent changes may affect aggregate counts; this is not a locked purge manifest. The former destructive date-cutoff POST endpoint now rejects requests, and the purge UI is replaced by preview. There is no automatic/scheduled appointment cleanup in this release.

Before any eventual cleanup: verify the actual final date, check each exception, review identity-linked and guest-linked records, obtain the required deletion authorization, and verify a replacement encrypted backup plus its scheduled expiry. Never run the old date-based purge as a substitute. Account deletion, Google identifiers, sessions, push subscriptions and backups need their own reviewed erasure procedure; an appointment report does not implement whole-account erasure.

## Backup registry and dry run

`scripts/backup.mjs` encrypts/decrypts only. No matching IntimaCare backup scheduled task was found on this computer during the preceding read-only inspection. No active 30-day rotation configuration or complete local/off-device destination inventory was located. An off-device recovery drill confirmed by the owner does not prove an active expiry schedule.

Copy `scripts/backup-retention.example.json` into the existing ignored `private/` directory and fill it privately with the actual managed destinations. The provided example deliberately leaves directories empty. Do not put real paths, receipts, recovery keys or exported data in Git. Each managed copy needs its basename, original creation time, SHA-256 and a successful isolated-restore verification receipt time, for example:

```json
{"file":"snapshot.backup","createdAt":"<original ISO timestamp>","sha256":"<64 lowercase hex characters>","restoreVerifiedAt":"<verified restore ISO timestamp>"}
```

Do not manufacture receipts or use a file's copied/modified time as its original creation date. A hash checks archive identity, not restoration by itself; `restoreVerifiedAt` is an operator attestation that must refer to an actual completed restore. The planner does not decrypt or independently repeat the restore.

Run read-only:

```powershell
node scripts/backup-retention.mjs private/backup-retention.json
```

The planner checks archive hashes, denies symlink archives/destination roots, detects unmanaged files/subdirectories, and requires the newest replacement copy to have a matching hash and restore receipt and to be less than 30 days old before listing expired candidates. It does not list private paths or filenames in output. It never deletes, rewrites or exports any file. `removed` is always zero; nonzero exit denotes an unresolved blocker.

The example report is **not an inspection of real backup destinations**. Both directory fields are unconfigured, so it reports them unavailable. No off-device destination was connected or verified. Even a successful inventory deliberately reports `automaticExpiryEnforced: false` and `publicationBlocked: true`: no expiry executor/scheduler is installed or enabled. This prevents a dry-run manifest from being mistaken for an enforced policy.

## Operator activation plan — not executed

1. Inventory every local/off-device/cloud/recovery copy with the clinic owner; identify who can enforce expiry on each medium, including service-provider recovery snapshots. Disconnected destinations remain blocked.
2. Record original archive dates and authentic verification receipts privately. Do not delete existing copies during this preparation.
3. At each destination, create and independently restore-verify a fresh encrypted replacement before considering any expired copy for removal. Abort if the newest replacement fails or if inventory is incomplete.
4. Review the dry-run plan with the operator, then separately authorize/configure a fail-closed expiry job for those precise destinations. Limit it to registered archives; preserve the newest verified replacement. Do not install a job that silently deletes the currently protected existing backups.
5. Test that job on synthetic archives first. Then verify the actual schedule, destination access, original creation-time enforcement and expiry after deletion requests. Retain non-sensitive receipts and alert on missed runs. A removal receipt must not retain patient data.
6. If an unavailable/failed destination prevents expiry, report the breach of the target and stop claiming a maximum 30-day retention. A paused rotation cannot guarantee that maximum.
7. Reconcile restore operations with prior deletion requests before restoring service; an old recovery copy must not silently reintroduce deleted records.

**Historical prerequisite, superseded by the latest owner scope decision:** backup automation/additional cleanup are not required for Branding. Do not publish a 30-day backup guarantee based on this planner or this runbook alone. The owner superseded this historical prerequisite; the example remains an optional dry-run reference only.

## Changed implementation files

Core: `backend/api.ts`, `shared/clinic.ts`, `shared/retention.ts`, `migrations/0007_appointment_retention.sql`, `frontend/src/dashboard.tsx`, `frontend/src/words.ts`. Backup preparation: `scripts/backup-retention.mjs`, `scripts/backup-retention.example.json`. Isolated test coverage: `tests/unit/retention.test.ts`, `tests/unit/lifecycle.test.mjs`, `tests/unit/backup-retention.test.mjs`, `tests/e2e/retention-checks.ts`, `tests/e2e/worker.mjs`, `tests/e2e/workflow.spec.ts`, `vitest.config.ts`. Related README, release/backup/OAuth/readiness/operations/Terms/testing documentation distinguishes the previously deployed release from these local-only changes.

## Completed local verification

Typecheck, 32 unit tests, production frontend build, gateway integration and the final full 52-case Chromium run passed (2.6 minutes). Migration tests compare all original synthetic appointment rows before/after and check SQLite integrity/foreign keys. Browser checks cover explicit completion time, preservation of holds, failed-save rollback/pending controls, doctor authorization, rejected destructive POST and bilingual mobile/desktop reports. All runtime data is synthetic/isolated; production and existing private backup archives were not modified.

The saved ignored `.wrangler/retention-preparation-backup-report.json` reports zero actual destinations inspected, zero removals, automatic expiry false and publication blocked. This is the unconfigured example registry result, not a verified inventory of real local/off-device copies. No active expiry schedule was created.

## Full local release approved — 19 December 2026

The owner subsequently authorized committing/pushing/deploying all current local changes. This supersedes the earlier instruction to leave lifecycle preparation local, for this release only. Included: bilingual homepage search descriptions, existing PNG favicon declarations, homepage-only hours data-nosnippet, explicit doctor completion timestamps, exception holds and read-only retention preview, additive migration 0007, inspection-only backup reporting and updated documentation. No scheduled cleanup/backup rotation is enabled and no existing records/backups are purged or dates backfilled. The example's 30-day report target is historical preparation, not a public fixed-expiry promise. Existing approved Privacy/Terms from origin/main are preserved.

Production migration 0007 must precede the new API. Release validation, remote migration and live deployment results will be recorded after execution; this approval note is not proof they succeeded. Only the public /en and /hi homepage recrawl requests are authorized; do not resubmit the sitemap or request all 14 URLs. Stop further requests if Google quota blocks a request.
