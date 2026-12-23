# Environment Variable Secret Encryption & Migration Guide

## Prerequisites & Configuration Loading

1. Generate a cryptographically random 32-byte encryption key (do **not** reuse `JWT_SECRET`):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   (Alternatively, 32 random bytes encoded as 44-character canonical base64 is also accepted.)
2. Set `ENV_ENCRYPTION_KEY` in your runtime environment:
   - **Render (production)**: Render Dashboard -> Backend Service -> **Environment** -> Add `ENV_ENCRYPTION_KEY`.
   - **Local development**: `server/src/.env`.
3. Keep `ENV_ENCRYPTION_KEY` separate from `JWT_SECRET`; the server and migration script fail closed if `ENV_ENCRYPTION_KEY` is missing, malformed, all-zero, or equal to `JWT_SECRET`.
4. When invoked via CLI, `server/src/scripts/migrateEnvSecrets.js` preserves explicitly supplied process environment variables first (`MONGODB_URI`, `ENV_ENCRYPTION_KEY`) and falls back to `server/src/.env` (matching `server/src/server.js`).

## Supported Migration Commands

Run from `server/`:

- **Dry-run (default, zero database writes, prints target DB/collection without credentials):**
  ```bash
  node src/scripts/migrateEnvSecrets.js
  ```
- **Dry-run with explicit target database guard:**
  ```bash
  node src/scripts/migrateEnvSecrets.js --expected-db=<db_name>
  ```
- **Execute migration (explicit approval via `--execute`, atomic `$set` + `$unset` per record):**
  ```bash
  node src/scripts/migrateEnvSecrets.js --execute --expected-db=<db_name>
  ```
  (You may also pass `ENV_ENCRYPTION_KEY=... MONGODB_URI=...` inline in the shell; explicitly supplied environment variables take precedence over `server/src/.env`.)

## Backup & Rollback Procedure

1. **Before executing migration**, create a MongoDB Atlas snapshot and/or a collection backup of `envvars` (pass `--db=<db_name>` if your URI does not include the database path):
   ```bash
   mongodump --uri="$MONGODB_URI" --db=<db_name> --collection=envvars --out=./backup-envvars-$(date +%Y%m%d%H%M%S)
   ```
   Run the migration during a low-traffic window (or pause env-var writes) so no new records are created between backup and verification.
2. **Preventing accidental data loss during rollback**:
   - **Do not** run `mongorestore --drop` blindly if new records or updates occurred after the backup was taken, as `--drop` deletes post-backup records.
   - Instead, restore the backup into a temporary staging collection (e.g., `--collection=envvars_backup`) and selectively restore only affected pre-migration `_id` documents, or use MongoDB Atlas point-in-time recovery.
3. **Preventing insecure API responses during rollback**:
   - **Never** roll back the backend service to a pre-encryption commit while plaintext `isSecret: true` records exist in `envvars`, because older server builds return `value` in `GET` responses.
   - Keep the hardened server code running (it safely masks unmigrated plaintext secrets as `value: null` with `needsMigration: true` and blocks reveal with HTTP `409`), or disable env-var endpoints before any database-level rollback.
   - Retain backups securely until post-migration Owner reveal is verified in production, then delete local dump files.

## Production Deployment Sequence (Render Auto-Deploy)

1. **Pre-configure Render BEFORE merging to `main`**:
   - In Render Dashboard -> Backend Service -> **Environment**, add `ENV_ENCRYPTION_KEY` **before** merging the PR (or temporarily pause Render auto-deploy until `ENV_ENCRYPTION_KEY` is saved).
   - Reason: Render auto-deploy triggers immediately on merge to `main`; if `ENV_ENCRYPTION_KEY` is absent when the new build boots, secret creation, modification, and reveal fail closed (`503`) until the key is added and the service restarts.
2. **Merge and allow Render auto-deploy** (backend + Vercel frontend):
   - Confirm the Render deploy is live and healthy (`/api/health`).
   - While migration has not yet run, legacy plaintext secrets remain protected: list endpoints return `value: null` (`needsMigration: true`) and reveal returns `409`.
3. **Backup production `envvars`**:
   - Trigger a MongoDB Atlas snapshot or `mongodump` backup of `envvars`.
4. **Verify target & dry-run (zero writes)**:
   - In Render Shell (or an authorized operator shell with `ENV_ENCRYPTION_KEY` and `MONGODB_URI`), run:
     ```bash
     cd server && node src/scripts/migrateEnvSecrets.js --expected-db=<prod_db_name>
     ```
   - Confirm `migration_target` shows the expected `database` and `collection: "envvars"` (no URI/credentials printed), and verify `wouldMigrate`, `skippedEncrypted`, `skippedNonSecret`, and `failed: 0`.
5. **Execute migration**:
   ```bash
   cd server && node src/scripts/migrateEnvSecrets.js --execute --expected-db=<prod_db_name>
   ```
   - If `conflicts > 0` (meaning an Owner concurrently updated a secret while migration ran), re-run dry-run/execute to process any remaining unmigrated records cleanly without overwriting concurrent edits.
6. **Verify idempotency & runtime behavior**:
   - Re-run dry-run (`cd server && node src/scripts/migrateEnvSecrets.js --expected-db=<prod_db_name>`) and confirm `wouldMigrate: 0`, `remainingPlaintextSecrets: 0`, and `failed: 0`.
   - Verify a project Owner can reveal a migrated secret (`POST /api/projects/:projectId/envvars/:envVarId/reveal`) and that Editors/Viewers receive `403`.

## Key Rotation Recommendations & Limitations

- **Current version**: `encryptionVersion: 1` (AES-256-GCM with 12-byte random IV, 16-byte auth tag, and AAD bound to `projectId` + `envVarId`).
- **Key rotation**: Because `encryptionVersion: 1` uses a single active `ENV_ENCRYPTION_KEY`, rotating the key requires decrypting all `version: 1` records with the old key and re-encrypting under the new key in a scheduled maintenance pass (or extending `envCrypto.js` to support versioned key lookup by `encryptionVersion`).
- **Limitations**:
  - `EnvAuditLog` records metadata (`action`, `outcome`, `project`, `envVar`, `envKey`, `environment`, `actor`, `reason`, `ip`, `userAgent`) without values and relies on MongoDB retention.
  - Reveal rate limiting uses in-memory `express-rate-limit` per server instance (20 requests/minute/IP).
