# IntimaYucare backup and restore

## Current recovery evidence

- Existing production D1 `intimacare`, UUID `f91b4924-e622-4a54-ba8b-7883b082b34d`, confirmed in Phase 2 preflight; all migrations 0001–0007 present. The release has no data/schema changes, so application rollback uses the [Phase 1 source and Cloudflare versions](DEPLOYMENT_GUIDE.md) rather than restoring records.
- The previously registered encrypted production archive candidate exists locally (metadata only checked). Earlier 18 December evidence records a successful isolated encrypted snapshot restoration, schema/row comparison, integrity, foreign-key, TOTP recovery and overlap checks. The owner confirmed off-device copy and recovery-key restoration. No fresh archive checksum, decryption, sync verification or independently controlled destination inventory was performed for Phase 2. Do not infer new restore success or independent OneDrive protection from file presence.
- Wrangler `npx wrangler d1 time-travel info intimacare --config wrangler.backend.jsonc` successfully returned a recovery bookmark in the Phase 2 preflight. Cloudflare documents 7 days of history on Workers Free (30 days on Paid); a bookmark is bounded point-in-time recovery, not an encrypted off-device archive. Store recovery material privately. No restore was attempted. [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/).
- The archive's original receipt recorded local recovery material and a portable password pepper, but Cloudflare-only secrets are not exported by D1. Maintain separate secure recovery copies of required keys. Production credentials and backups never enter Git. The existing account's key restoration was owner-confirmed, not re-tested now.
- Owner policy: encrypted backups are used for recovery, deleted information can remain until its backup is replaced or removed during routine rotation. No fixed expiry promise, enforced 30-day cleanup, scheduled rotation or separate off-device destination is freshly verified. Backup automation/additional cleanup are outside Phase 2. Preserve every existing backup.

## Manual backup procedure (separately approved future operation)

Confirm the correct target and approved restricted directory. Store encrypted copies independently with the wrapping secrets and archive key in separate secure vaults. SQL exports and restored files contain private information. Never upload them to GitHub or logs. The procedure below is for future authorized backup/isolated recovery only; no new export/restore is part of this release.

## Backup

1. Confirm the database target. Export with `npx wrangler d1 export intimacare --remote --config wrangler.backend.jsonc --output <restricted-directory>/export.sql.local`. For a local dummy rehearsal, use `--local`.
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
