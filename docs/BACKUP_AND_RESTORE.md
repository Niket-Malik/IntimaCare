# Backup and recovery

Encrypted backups are for recovery. Deleted information may remain until replaced or removed in routine rotation. No fixed expiry or automatic rotation is claimed. The clinic owner manages destinations. The owner confirmed off-device and recovery-key restoration; isolated restore evidence is preserved in Git. OneDrive sync alone is not proof of independent recovery. D1 Time Travel provides bounded recovery; maintain encrypted archives and separate recovery keys.

## Backup procedure

Confirm the correct target and approved restricted directory. Store encrypted copies independently with the wrapping secrets and archive key in separate secure vaults. SQL exports and restored files contain private information. Never upload them to GitHub or logs. The procedure below is for future authorized backup/isolated recovery only; no new export/restore is part of this release.

## Backup

1. Confirm the database target. Export with `npx wrangler d1 export DB --remote --config wrangler.backend.jsonc --output <restricted-directory>/export.sql.local`. For a local dummy rehearsal, use `--local`.
2. Set `INTIMACARE_BACKUP_KEY` privately in your environment. Run `node scripts/backup.mjs encrypt <input-export> <new-output.backup>`. The script uses scrypt and AES-256-GCM, creates new outputs only, and supports files up to 510 MiB.
3. Store the encrypted file independently. Record the backup date, database and schema version without including patient data. Clear the plaintext copy using the clinic’s approved cleanup process. Use an OS scheduler on an approved operator machine if automating exports and encryption. This project supplies the manual route, so it needs no additional cloud service.

## Restore

Use an isolated SQLite destination for rehearsal. Remote D1 drills require separate authorization. Never use it to overwrite production without explicit recovery approval.

1. Create a new, empty isolated D1 database. Confirm that its binding and UUID are distinct from the live database.
2. Decrypt on an encrypted volume using `node scripts/backup.mjs decrypt <input.backup> <new-output.sql.local>`. Failed authentication produces no restored file.
3. Import the full SQL export using `npx wrangler d1 execute <restore-database> --remote --file <new-output.sql.local>`. A full export contains schema and data. Verify migration history before applying later revisions. [Cloudflare import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
4. Check schema, row counts, accepted overlap protection and sample appointments in isolation. Keep the original TOTP wrapping key and password pepper when restoring accounts. Revoke sessions before returning an actual recovered database to use.
5. Record the result of the drill. Clean up the plaintext SQL securely. Swap the live binding only after the clinic approves recovery.

[D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) may help with operational recovery. Keep independent encrypted exports for separate recovery.


## Read-only rotation planner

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
