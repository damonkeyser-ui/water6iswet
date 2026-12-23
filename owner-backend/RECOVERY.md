# Water6iswet recovery checklist

The current Render free web service uses ephemeral file storage. A GitHub copy of the source does not contain live accounts. Do not restart, redeploy, change environment variables with deployment, or upgrade the service before obtaining a verified private snapshot. Free Render web services do not provide shell access. Ask Render support whether they can recover the running instance's data without restarting it. If they cannot, the existing app has no complete export endpoint and a full backup cannot currently be guaranteed.

## When a private copy is available

1. Obtain a consistent copy of the running `DATA_DIR/db.json` through an authorized private recovery path. The default is `owner-backend/data/db.json`. Never commit or upload it to a public service. It may contain password hashes, session tokens, and private user data.
2. On a trusted device, set `W6_BACKUP_PASSPHRASE` privately in the process environment to a strong unique passphrase of at least 16 characters. Do not put it in shell history, source control, or chat.
3. Run `node owner-backend/tools/backup-state.mjs encrypt /private/db.json /private/w6-backup.enc` and then `node owner-backend/tools/backup-state.mjs verify /private/w6-backup.enc`. Keep the encrypted file in two private locations and the passphrase separately.
4. Test `node owner-backend/tools/backup-state.mjs decrypt /private/w6-backup.enc /private/restore-test.json` on a trusted device. Outputs must be new files. Compare the restored state with the source privately. Securely remove the plaintext test copy when finished.
5. Before a migration, arrange a consistent final snapshot with writes paused and verify it. Import the complete JSON state into durable storage and test recovery before switching the service. Keep the backup private. Revoke old sessions if appropriate.

## Turnstile

Create a managed widget restricted to `water6iswet.pages.dev`. Store the public site key in Render as `TURNSTILE_SITE_KEY` and the private secret as `TURNSTILE_SECRET_KEY`. Set `TURNSTILE_HOSTNAMES=water6iswet.pages.dev`. Never publish the secret. Enable `TURNSTILE_REQUIRED=1` only after the reviewed integration is deployed and the data migration is safe. Test sign-in and registration with a fresh challenge. Changing active Render variables can restart the service, so wait for backup and durable storage first.
