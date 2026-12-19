# Backup and restore

Latest drill, 18 December 2026: the encrypted production snapshot was verified by restoring all exported rows/schema into an isolated local SQLite database using the D1 export schema. Integrity, foreign keys, TOTP recovery and insert/approval overlap protection passed. Temporary plaintext was removed and production records/configuration remained unchanged. The owner confirmed a separate-device encrypted copy. The archive contains local recovery configuration and a portable password pepper, but does not export Cloudflare-only secrets. Latest owner update, 18 December 2026: backup/recovery, including off-device backup and recovery-key restoration, is complete based on the owner's manual verification. Codex did not independently repeat that restoration or inspect private keys. Backup frequency and recovery targets are not specified or measured by this confirmation. See [deployment status](DEPLOYMENT_STATUS.md); private archive locations and records are not included in Git.

Use the clinic’s approved, access-controlled encrypted local folder. Full SQL and restored SQL contain private information. Store the encrypted backup off the primary host, with the wrapping secrets and backup key in separate secure vaults. Use a high-entropy random backup key of at least 32 characters managed by the clinic. Keep exports out of public repositories and synced public folders.

## Backup

1. Confirm the database target. Export with `npx wrangler d1 export DB --remote --output <restricted-directory>/export.sql.local`. For a local dummy rehearsal, use `--local`.
2. Set `INTIMACARE_BACKUP_KEY` privately in your environment. Run `node scripts/backup.mjs encrypt <input-export> <new-output.backup>`. The script uses scrypt and AES-256-GCM, creates new outputs only, and supports files up to 510 MiB.
3. Store the encrypted file independently. Record the backup date, database and schema version without including patient data. Clear the plaintext copy using the clinic’s approved cleanup process. Use an OS scheduler on an approved operator machine if automating exports and encryption. This project supplies the manual route, so it needs no additional cloud service.

## Restore

The current drill used a local isolated SQLite destination and created no cloud database. The remote-D1 procedure below is an optional future drill, requiring approval for creating/importing/deleting that separate resource. Never use it to overwrite production without explicit recovery approval.

1. Create a new, empty isolated D1 database. Confirm that its binding and UUID are distinct from the live database.
2. Decrypt on an encrypted volume using `node scripts/backup.mjs decrypt <input.backup> <new-output.sql.local>`. Failed authentication produces no restored file.
3. Import the full SQL export using `npx wrangler d1 execute <restore-database> --remote --file <new-output.sql.local>`. A full export contains schema and data. Verify migration history before applying later revisions. [Cloudflare import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
4. Check schema, row counts, accepted overlap protection and sample appointments in isolation. Keep the original TOTP wrapping key and password pepper when restoring accounts. Revoke sessions before returning an actual recovered database to use.
5. Record the result of the drill. Clean up the plaintext SQL securely. Swap the live binding only after the clinic approves recovery.

[D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) may help with operational recovery. Keep independent encrypted exports for separate recovery.

See the [operations handover and unpublished bilingual privacy draft](OPERATIONS_HANDOVER.md) for consolidated request-handling, retention, incident and recovery procedures. The owner has manually verified privacy details and recovery-key/off-device restoration complete; Codex has not repeated those private checks.
