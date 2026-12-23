const path = require('path');
const mongoose = require('mongoose');
const EnvVar = require('../models/EnvVar');
const {
  getValidatedEncryptionKey,
  encryptSecretValue,
} = require('../utils/envCrypto');

/**
 * Idempotent migration for legacy plaintext secret EnvVar documents.
 *
 * Defaults to dry-run mode (no database writes). Pass { execute: true }
 * (or CLI flag --execute) to encrypt legacy secrets and unset plaintext `value`.
 * Never logs connection strings, credentials, encryption keys, or plaintext values.
 */
async function migrateEnvSecrets({
  execute = false,
  mongoUri = process.env.MONGODB_URI,
  expectedDb = undefined,
} = {}) {
  // Fail closed immediately if ENV_ENCRYPTION_KEY is missing or invalid
  getValidatedEncryptionKey();

  const shouldManageConnection = mongoose.connection.readyState === 0;
  if (shouldManageConnection) {
    if (!mongoUri) {
      throw new Error('MONGODB_URI is required to run migration.');
    }
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });
  }

  const database = mongoose.connection.name;
  const collection = EnvVar.collection.collectionName;
  const host = mongoose.connection.host;

  if (expectedDb && database !== expectedDb) {
    if (shouldManageConnection && mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    throw new Error(
      `Target database mismatch: connected to "${database}", expected "${expectedDb}". Aborting without writes.`
    );
  }

  // Safe target identification before any cursor scan or write (no URI/credentials)
  console.log(
    JSON.stringify({
      event: 'migration_target',
      mode: execute ? 'execute' : 'dry-run',
      host,
      database,
      collection,
    })
  );

  const stats = {
    mode: execute ? 'execute' : 'dry-run',
    database,
    collection,
    totalScanned: 0,
    migrated: 0,
    wouldMigrate: 0,
    skippedEncrypted: 0,
    skippedNonSecret: 0,
    conflicts: 0,
    failed: 0,
    remainingPlaintextSecrets: 0,
  };

  try {
    const cursor = EnvVar.collection.find({});

    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      stats.totalScanned += 1;

      if (doc.isSecret !== true) {
        stats.skippedNonSecret += 1;
        continue;
      }

      const alreadyEncrypted = Boolean(
        doc.encryptedValue && doc.iv && doc.authTag && doc.encryptionVersion
      );

      if (alreadyEncrypted) {
        // Ensure no stray plaintext `value` remains on an already-encrypted record
        if (Object.prototype.hasOwnProperty.call(doc, 'value')) {
          if (execute) {
            await EnvVar.collection.updateOne(
              {
                _id: doc._id,
                isSecret: true,
                encryptedValue: doc.encryptedValue,
              },
              { $unset: { value: '' } }
            );
          }
        }
        stats.skippedEncrypted += 1;
        continue;
      }

      if (typeof doc.value !== 'string' || doc.value.trim() === '' || !doc.project || !doc._id) {
        stats.failed += 1;
        continue;
      }

      if (!execute) {
        stats.wouldMigrate += 1;
        continue;
      }

      try {
        const encryptedPayload = encryptSecretValue(doc.value.trim(), {
          projectId: doc.project,
          envVarId: doc._id,
        });

        // Optimistic concurrency guard: only migrate if the record has not been
        // encrypted or modified concurrently since the cursor read it.
        const atomicFilter = {
          _id: doc._id,
          isSecret: true,
          value: doc.value,
          encryptedValue: { $exists: false },
        };
        if (doc.updatedAt !== undefined) {
          atomicFilter.updatedAt = doc.updatedAt;
        }
        if (doc.__v !== undefined) {
          atomicFilter.__v = doc.__v;
        }

        const updateResult = await EnvVar.collection.updateOne(atomicFilter, {
          $set: encryptedPayload,
          $unset: { value: '' },
        });

        if (updateResult.modifiedCount !== 1) {
          const current = await EnvVar.collection.findOne({ _id: doc._id });
          if (
            current &&
            current.encryptedValue &&
            current.iv &&
            current.authTag &&
            current.encryptionVersion &&
            !Object.prototype.hasOwnProperty.call(current, 'value')
          ) {
            stats.skippedEncrypted += 1;
          } else {
            console.warn(
              `EnvVar record ${doc._id} was modified concurrently during migration; skipped without overwriting.`
            );
            stats.conflicts += 1;
          }
          continue;
        }

        // Verify plaintext `value` was removed and encrypted fields exist
        const verified = await EnvVar.collection.findOne({ _id: doc._id });
        if (
          !verified ||
          Object.prototype.hasOwnProperty.call(verified, 'value') ||
          !verified.encryptedValue ||
          !verified.iv ||
          !verified.authTag ||
          !verified.encryptionVersion
        ) {
          stats.failed += 1;
          continue;
        }

        stats.migrated += 1;
      } catch (recordErr) {
        console.error(`Migration failed for EnvVar record ${doc._id}: ${recordErr.message}`);
        stats.failed += 1;
      }
    }

    stats.remainingPlaintextSecrets = await EnvVar.collection.countDocuments({
      isSecret: true,
      value: { $exists: true },
    });

    return stats;
  } finally {
    if (shouldManageConnection && mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
}

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
  require('dotenv').config({ quiet: true });

  const args = process.argv.slice(2);
  const execute = args.includes('--execute');
  const expectedDbArg = args.find((arg) => arg.startsWith('--expected-db='));
  const expectedDb = expectedDbArg ? expectedDbArg.slice('--expected-db='.length) : undefined;

  migrateEnvSecrets({ execute, expectedDb })
    .then((stats) => {
      console.log('EnvVar secret migration summary:', JSON.stringify(stats, null, 2));
      if (stats.failed > 0 || stats.conflicts > 0) {
        process.exit(1);
      }
      process.exit(0);
    })
    .catch((err) => {
      console.error(`Migration aborted: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { migrateEnvSecrets };
