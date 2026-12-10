const {
  createCredential: createCredentialRecord,
  deleteCredential: deleteCredentialRecord,
  getCredentialById,
  listAllCredentials,
  listPublicCredentials,
  updateCredential: updateCredentialRecord,
} = require('../services/credentialService');
const { isValidObjectId, validateCredentialPayload } = require('../utils/requestValidators');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const normalizeCredential = (item) => ({
  _id: item._id,
  title: item.title,
  type: item.type,
  issuer: item.issuer,
  referenceNumber: item.referenceNumber || '',
  validUntil: item.validUntil || '',
  logoUrl: item.logoUrl || '',
  documentUrl: item.documentUrl || '',
  description: item.description || '',
  isVerified: Boolean(item.isVerified),
  createdAt: item.createdAt,
});

const getCredentials = async (req, res) => {
  try {
    const items = await listPublicCredentials();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Verified credentials fetched successfully.',
      data: {
        credentials: items.map(normalizeCredential),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to fetch credentials.',
    });
  }
};

const getAdminCredentials = async (req, res) => {
  try {
    const items = await listAllCredentials();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'All credentials fetched successfully.',
      data: {
        credentials: items.map(normalizeCredential),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to fetch credentials.',
    });
  }
};

const createCredential = async (req, res) => {
  try {
    const errors = validateCredentialPayload(req.body);
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid credential payload.',
        errors,
      });
    }

    const created = await createCredentialRecord({
      title: req.body.title.trim(),
      type: String(req.body.type).trim(),
      issuer: req.body.issuer.trim(),
      referenceNumber: typeof req.body.referenceNumber === 'string' ? req.body.referenceNumber.trim() : '',
      validUntil: typeof req.body.validUntil === 'string' ? req.body.validUntil.trim() : '',
      logoUrl: typeof req.body.logoUrl === 'string' ? req.body.logoUrl.trim() : '',
      documentUrl: typeof req.body.documentUrl === 'string' ? req.body.documentUrl.trim() : '',
      description: typeof req.body.description === 'string' ? req.body.description.trim() : '',
      isVerified: req.body.isVerified === undefined ? true : req.body.isVerified === true || req.body.isVerified === 'true',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Credential created successfully.',
      data: normalizeCredential(created),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to create credential.',
    });
  }
};

const updateCredential = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, { statusCode: 400, message: 'Invalid credential id.' });
    }

    const errors = validateCredentialPayload(req.body, { partial: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid credential payload.',
        errors,
      });
    }

    const existing = await getCredentialById(id);
    if (!existing) {
      return sendError(res, { statusCode: 404, message: 'Credential not found.' });
    }

    const allowedUpdate = {};
    if (req.body.title !== undefined) allowedUpdate.title = req.body.title.trim();
    if (req.body.type !== undefined) allowedUpdate.type = String(req.body.type).trim();
    if (req.body.issuer !== undefined) allowedUpdate.issuer = req.body.issuer.trim();
    if (req.body.referenceNumber !== undefined) allowedUpdate.referenceNumber = String(req.body.referenceNumber || '').trim();
    if (req.body.validUntil !== undefined) allowedUpdate.validUntil = String(req.body.validUntil || '').trim();
    if (req.body.logoUrl !== undefined) allowedUpdate.logoUrl = String(req.body.logoUrl || '').trim();
    if (req.body.documentUrl !== undefined) allowedUpdate.documentUrl = String(req.body.documentUrl || '').trim();
    if (req.body.description !== undefined) allowedUpdate.description = String(req.body.description || '').trim();
    if (req.body.isVerified !== undefined) {
      allowedUpdate.isVerified = req.body.isVerified === true || req.body.isVerified === 'true';
    }

    const updated = await updateCredentialRecord(id, allowedUpdate);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Credential updated successfully.',
      data: normalizeCredential(updated),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to update credential.',
    });
  }
};

const deleteCredential = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, { statusCode: 400, message: 'Invalid credential id.' });
    }

    const deleted = await deleteCredentialRecord(id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Credential not found.' });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Credential deleted successfully.',
      data: { id },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to delete credential.',
    });
  }
};

module.exports = {
  createCredential,
  deleteCredential,
  getAdminCredentials,
  getCredentials,
  normalizeCredential,
  updateCredential,
};

