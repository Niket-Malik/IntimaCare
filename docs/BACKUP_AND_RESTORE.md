# Backup and restore

Use the clinic’s approved, access-controlled encrypted local folder. Full SQL and restored SQL contain private information. Store the encrypted backup off the primary host, with the wrapping secrets and backup key in separate secure vaults. Use a high-entropy random backup key of at least 32 characters managed by the clinic. Keep exports out of public repositories and synced public folders.

## Backup

1. Confirm the database target. Export with `npx wrangler d1 export DB --remote --output <restricted-directory>/export.sql.local`. For a local dummy rehearsal, use `--local`.
2. Set `INTIMACARE_BACKUP_KEY` privately in your environment. Run `node scripts/backup.mjs encrypt <input-export> <new-output.backup>`. The script uses scrypt and AES-256-GCM, creates new outputs only, and supports files up to 510 MiB.
3. Store the encrypted file independently. Record the backup date, database and schema version without including patient data. Clear the plaintext copy using the clinic’s approved cleanup process. Use an OS scheduler on an approved operator machine if automating exports and encryption. This project supplies the manual route, so it needs no additional cloud service.

## Restore

1. Create a new, empty isolated D1 database. Confirm that its binding and UUID are distinct from the live database.
2. Decrypt on an encrypted volume using `node scripts/backup.mjs decrypt <input.backup> <new-output.sql.local>`. Failed authentication produces no restored file.
3. Import the full SQL export using `npx wrangler d1 execute <restore-database> --remote --file <new-output.sql.local>`. A full export contains schema and data. Verify migration history before applying later revisions. [Cloudflare import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
4. Check schema, row counts, accepted overlap protection and sample appointments in isolation. Keep the original TOTP wrapping key and password pepper when restoring accounts. Revoke sessions before returning an actual recovered database to use.
5. Record the result of the drill. Clean up the plaintext SQL securely. Swap the live binding only after the clinic approves recovery.

[D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) may help with operational recovery. Keep independent encrypted exports for separate recovery.
