# PostgreSQL backup and restore (development baseline)

The PowerShell backup script creates PostgreSQL custom-format dumps, encrypts them with AES-256-CBC using OpenSSL PBKDF2 key derivation, and writes a keyed HMAC-SHA256 sidecar to detect tampering before restore. It removes encrypted backups and their HMAC files older than the configured retention window (30 days by default). Plaintext dumps are kept only in the system temporary directory and deleted after each run.

Backups are local development artifacts. They are ignored by Git, must be stored on a protected disk, and must never contain real patient data in this phase. The encryption passphrase and database password are supplied through environment variables; do not put either value in scripts, Compose files, shell history, or commits.

## Create a backup

In PowerShell, set `PGPASSWORD` and `BACKUP_ENCRYPTION_PASSPHRASE` in the session, plus `PGHOST`, `PGPORT`, `PGUSER`, and `PGDATABASE` as needed. The backup script signs in as `backup_reader` unless `PGUSER` is set. Set `PG_BIN` or `OPENSSL_EXE` if the default executable paths differ.

```powershell
./scripts/database/backup-postgres.ps1 -RetentionDays 30
```

Schedule the script with Windows Task Scheduler under the same Windows user, at a chosen daily time. Configure the task environment without placing secrets in its command line. The application database is not modified by the backup process.

## Restore test

Create a clean, disposable target database first. Set `PGUSER` to a superuser, because the restore puts back table owners and rights. A dump does not contain the roles themselves, so on a new server run `database/roles/create-roles.sql` before restoring. Then decrypt and restore:

```powershell
$env:PGDATABASE = "telemedicine_restore_test"
./scripts/database/restore-postgres.ps1 -BackupFile "<path-to-encrypted-backup>" -TargetDatabase $env:PGDATABASE
```

Verify expected schema/data with `psql`. Never test restores over a production or source database.

## Evidence

Record the date, PostgreSQL major version, source/target database names, encrypted backup SHA-256, restore result, and verifier. Do not record passwords or encryption passphrases.

### Phase 1 synthetic restore

- Date: 2026-12-15
- PostgreSQL: 18.1, disposable local cluster
- Source: `telemedicine`
- Restore target: `telemedicine_restore_test`
- Synthetic verification: `identity.backup_probe` returned row `1 | synthetic restore check`
- Encrypted backup SHA-256: `7C457BC1E907C5D33A3AABAD2F8C5F48C0292FF8E86532256683F04B5D17A020`
- Result: backup encryption, HMAC validation, decryption, restore and row verification passed; a separately modified encrypted copy was rejected by the HMAC check.
