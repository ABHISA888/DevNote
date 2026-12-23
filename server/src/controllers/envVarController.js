const mongoose = require('mongoose');
const EnvVar = require('../models/EnvVar');
const Project = require('../models/Project');
const EnvAuditLog = require('../models/EnvAuditLog');
const { checkProjectAccess } = require('../utils/roleHelper');
const {
  encryptSecretValue,
  decryptSecretValue,
  EnvEncryptionConfigError,
  EnvDecryptionError,
} = require('../utils/envCrypto');

const VALID_ENVIRONMENTS = ['Development', 'Testing', 'Production'];
const MASKED_SECRET_PLACEHOLDER = '••••••••••••••';

const isValidObjectId = (id) => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);

const serializeEnvVar = (doc) => {
  const isSecret = Boolean(doc.isSecret);
  const isEncrypted =
    isSecret && Boolean(doc.encryptedValue && doc.iv && doc.authTag && doc.encryptionVersion);

  return {
    _id: doc._id,
    project: doc.project,
    key: doc.key,
    value: isSecret ? null : doc.value,
    maskedValue: isSecret ? MASKED_SECRET_PLACEHOLDER : undefined,
    description: doc.description || '',
    environment: doc.environment,
    isSecret,
    isEncrypted,
    needsMigration: isSecret && !isEncrypted,
    createdBy: doc.createdBy,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};

const recordEnvAudit = async (req, { action, outcome, projectId, envVar, reason = '' }) => {
  try {
    await EnvAuditLog.create({
      action,
      outcome,
      project: projectId,
      envVar: envVar._id,
      envKey: envVar.key || '',
      environment: envVar.environment || '',
      actor: req.user._id,
      reason,
      ip: req.ip || '',
      userAgent: typeof req.get === 'function' ? req.get('user-agent') || '' : '',
    });
  } catch (auditErr) {
    console.error(`EnvVar audit log error: ${auditErr.message}`);
  }
};

// Get all environment variables for a project (masked for secrets)
exports.getEnvVars = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (!(await checkProjectAccess(project, req.user._id, 'Viewer'))) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to view environment variables',
      });
    }

    const variables = await EnvVar.find({ project: project._id })
      .select('+encryptedValue +iv +authTag +encryptionVersion')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: variables.map(serializeEnvVar),
    });
  } catch (err) {
    return next(err);
  }
};

// Create a new environment variable
exports.createEnvVar = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request body',
      });
    }

    const { key, value, description, environment, isSecret } = req.body;

    if (
      typeof key !== 'string' ||
      key.trim() === '' ||
      typeof value !== 'string' ||
      value.trim() === '' ||
      typeof environment !== 'string' ||
      !VALID_ENVIRONMENTS.includes(environment)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid Key, Value, and Environment (Development, Testing, Production) are required',
      });
    }

    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string',
      });
    }

    if (isSecret !== undefined && typeof isSecret !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isSecret must be a boolean',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const targetIsSecret = Boolean(isSecret);
    const requiredRole = targetIsSecret ? 'Owner' : 'Editor';

    if (!(await checkProjectAccess(project, req.user._id, requiredRole))) {
      return res.status(403).json({
        success: false,
        message: targetIsSecret
          ? 'Access Forbidden: Only the project owner can create secret environment variables'
          : 'Access Forbidden: You do not have permission to create environment variables',
      });
    }

    const normalizedKey = key.trim();

    // Check for duplicate key in this environment
    const duplicate = await EnvVar.findOne({
      project: project._id,
      environment,
      key: normalizedKey,
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: `Variable with key "${normalizedKey}" already exists in the "${environment}" environment.`,
      });
    }

    const envVarId = new mongoose.Types.ObjectId();
    const docFields = {
      _id: envVarId,
      project: project._id,
      key: normalizedKey,
      description: description ? description.trim() : '',
      environment,
      isSecret: targetIsSecret,
      createdBy: req.user._id,
    };

    if (targetIsSecret) {
      const encryptedPayload = encryptSecretValue(value.trim(), {
        projectId: project._id,
        envVarId,
      });
      Object.assign(docFields, encryptedPayload);
    } else {
      docFields.value = value.trim();
    }

    const envVar = new EnvVar(docFields);
    const savedVar = await envVar.save();

    if (targetIsSecret) {
      await recordEnvAudit(req, {
        action: 'SECRET_CREATE',
        outcome: 'success',
        projectId: project._id,
        envVar: savedVar,
      });
    }

    return res.status(201).json({
      success: true,
      data: serializeEnvVar(savedVar),
    });
  } catch (err) {
    if (err instanceof EnvEncryptionConfigError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A duplicate environment variable key exists for this environment.',
      });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    return next(err);
  }
};

// Update an environment variable
exports.updateEnvVar = async (req, res, next) => {
  try {
    const { projectId, envVarId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    if (!isValidObjectId(envVarId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid environment variable ID format',
      });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request body',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const isOwner = await checkProjectAccess(project, req.user._id, 'Owner');
    const isEditor = isOwner || (await checkProjectAccess(project, req.user._id, 'Editor'));
    if (!isEditor) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to edit environment variables',
      });
    }

    const envVar = await EnvVar.findOne({ _id: envVarId, project: project._id }).select(
      '+encryptedValue +iv +authTag +encryptionVersion'
    );
    if (!envVar) {
      return res.status(404).json({
        success: false,
        message: 'Environment variable not found',
      });
    }

    const { key, value, description, environment, isSecret } = req.body;

    if (isSecret !== undefined && typeof isSecret !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isSecret must be a boolean',
      });
    }

    const nextIsSecret = isSecret !== undefined ? isSecret : envVar.isSecret;

    // Only Owner can modify secret records or change secret <-> non-secret classification
    if ((envVar.isSecret || nextIsSecret) && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Only the project owner can modify secret environment variables',
      });
    }

    if (key !== undefined) {
      if (typeof key !== 'string' || key.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Environment variable key cannot be empty',
        });
      }
      envVar.key = key.trim();
    }

    if (environment !== undefined) {
      if (typeof environment !== 'string' || !VALID_ENVIRONMENTS.includes(environment)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid environment target',
        });
      }
      envVar.environment = environment;
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Description must be a string',
        });
      }
      envVar.description = description.trim();
    }

    const hasIncomingValue = value !== undefined && value !== null;
    if (hasIncomingValue && typeof value !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Environment variable value must be a string',
      });
    }
    const trimmedIncomingValue = hasIncomingValue ? value.trim() : undefined;

    if (nextIsSecret) {
      if (trimmedIncomingValue !== undefined && trimmedIncomingValue !== '') {
        const encryptedPayload = encryptSecretValue(trimmedIncomingValue, {
          projectId: project._id,
          envVarId: envVar._id,
        });
        envVar.encryptedValue = encryptedPayload.encryptedValue;
        envVar.iv = encryptedPayload.iv;
        envVar.authTag = encryptedPayload.authTag;
        envVar.encryptionVersion = encryptedPayload.encryptionVersion;
        envVar.value = undefined;
      } else if (!envVar.isSecret) {
        // Converting non-secret -> secret without an explicit replacement value
        if (typeof envVar.value !== 'string' || envVar.value.trim() === '') {
          return res.status(400).json({
            success: false,
            message: 'A non-empty value is required to encrypt this variable',
          });
        }
        const encryptedPayload = encryptSecretValue(envVar.value.trim(), {
          projectId: project._id,
          envVarId: envVar._id,
        });
        envVar.encryptedValue = encryptedPayload.encryptedValue;
        envVar.iv = encryptedPayload.iv;
        envVar.authTag = encryptedPayload.authTag;
        envVar.encryptionVersion = encryptedPayload.encryptionVersion;
        envVar.value = undefined;
      } else if (!envVar.encryptedValue || !envVar.iv || !envVar.authTag || !envVar.encryptionVersion) {
        // Legacy unmigrated secret without a new replacement value
        return res.status(409).json({
          success: false,
          message: 'Legacy secret must be migrated or provided with a new value before updating.',
        });
      }
      envVar.isSecret = true;
    } else {
      if (envVar.isSecret) {
        // Converting secret -> non-secret (Owner only, already checked above)
        if (trimmedIncomingValue !== undefined && trimmedIncomingValue !== '') {
          envVar.value = trimmedIncomingValue;
        } else if (envVar.encryptedValue && envVar.iv && envVar.authTag && envVar.encryptionVersion) {
          envVar.value = decryptSecretValue(envVar, {
            projectId: project._id,
            envVarId: envVar._id,
          });
        } else {
          return res.status(409).json({
            success: false,
            message: 'Legacy secret must be migrated or provided with a new value before changing classification.',
          });
        }
        envVar.encryptedValue = undefined;
        envVar.iv = undefined;
        envVar.authTag = undefined;
        envVar.encryptionVersion = undefined;
      } else if (trimmedIncomingValue !== undefined) {
        if (trimmedIncomingValue === '') {
          return res.status(400).json({
            success: false,
            message: 'Environment variable value cannot be empty',
          });
        }
        envVar.value = trimmedIncomingValue;
      }
      envVar.isSecret = false;
    }

    // Check for duplicate key on update if key or environment changed
    if (key !== undefined || environment !== undefined) {
      const duplicate = await EnvVar.findOne({
        _id: { $ne: envVar._id },
        project: project._id,
        environment: envVar.environment,
        key: envVar.key,
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: `Variable with key "${envVar.key}" already exists in the "${envVar.environment}" environment.`,
        });
      }
    }

    const updatedVar = await envVar.save();

    if (updatedVar.isSecret || envVar.isSecret) {
      await recordEnvAudit(req, {
        action: 'SECRET_UPDATE',
        outcome: 'success',
        projectId: project._id,
        envVar: updatedVar,
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeEnvVar(updatedVar),
    });
  } catch (err) {
    if (err instanceof EnvEncryptionConfigError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    if (err instanceof EnvDecryptionError) {
      return res.status(500).json({
        success: false,
        message: 'Failed to decrypt secret value.',
      });
    }
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A duplicate environment variable key exists for this environment.',
      });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    return next(err);
  }
};

// Delete an environment variable
exports.deleteEnvVar = async (req, res, next) => {
  try {
    const { projectId, envVarId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    if (!isValidObjectId(envVarId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid environment variable ID format',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const isOwner = await checkProjectAccess(project, req.user._id, 'Owner');
    const isEditor = isOwner || (await checkProjectAccess(project, req.user._id, 'Editor'));
    if (!isEditor) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to delete environment variables',
      });
    }

    const envVar = await EnvVar.findOne({ _id: envVarId, project: project._id });
    if (!envVar) {
      return res.status(404).json({
        success: false,
        message: 'Environment variable not found',
      });
    }

    if (envVar.isSecret && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Only the project owner can delete secret environment variables',
      });
    }

    await EnvVar.deleteOne({ _id: envVar._id, project: project._id });

    if (envVar.isSecret) {
      await recordEnvAudit(req, {
        action: 'SECRET_DELETE',
        outcome: 'success',
        projectId: project._id,
        envVar,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Environment variable deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
};

// Explicitly reveal and decrypt a secret environment variable (Owner-only)
exports.revealEnvVar = async (req, res, next) => {
  try {
    const { projectId, envVarId } = req.params;

    res.set('Cache-Control', 'no-store');
    res.set('Pragma', 'no-cache');

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    if (!isValidObjectId(envVarId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid environment variable ID format',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const isOwner = await checkProjectAccess(project, req.user._id, 'Owner');
    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Only the project owner can reveal secret values',
      });
    }

    const envVar = await EnvVar.findOne({ _id: envVarId, project: project._id }).select(
      '+encryptedValue +iv +authTag +encryptionVersion'
    );
    if (!envVar) {
      return res.status(404).json({
        success: false,
        message: 'Environment variable not found',
      });
    }

    if (!envVar.isSecret) {
      return res.status(400).json({
        success: false,
        message: 'Only secret environment variables require reveal.',
      });
    }

    if (!envVar.encryptedValue || !envVar.iv || !envVar.authTag || !envVar.encryptionVersion) {
      await recordEnvAudit(req, {
        action: 'SECRET_REVEAL',
        outcome: 'failure',
        projectId: project._id,
        envVar,
        reason: 'legacy_unmigrated_secret',
      });
      return res.status(409).json({
        success: false,
        message: 'Secret value has not been migrated to encrypted storage yet.',
      });
    }

    let plaintext;
    try {
      plaintext = decryptSecretValue(envVar, {
        projectId: project._id,
        envVarId: envVar._id,
      });
    } catch (decryptErr) {
      const isConfigErr = decryptErr instanceof EnvEncryptionConfigError;
      await recordEnvAudit(req, {
        action: 'SECRET_REVEAL',
        outcome: 'failure',
        projectId: project._id,
        envVar,
        reason: isConfigErr ? 'encryption_config_invalid' : 'decryption_failed',
      });

      return res.status(isConfigErr ? 503 : 500).json({
        success: false,
        message: isConfigErr
          ? decryptErr.message
          : 'Failed to decrypt secret value.',
      });
    }

    await recordEnvAudit(req, {
      action: 'SECRET_REVEAL',
      outcome: 'success',
      projectId: project._id,
      envVar,
    });

    return res.status(200).json({
      success: true,
      data: {
        _id: envVar._id,
        key: envVar.key,
        environment: envVar.environment,
        value: plaintext,
      },
    });
  } catch (err) {
    return next(err);
  }
};
