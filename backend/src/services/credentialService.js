const Credential = require('../models/Credential');
const { getIsConnected } = require('../config/db');

const requireDbConnected = () => {
  if (!getIsConnected()) {
    const error = new Error('Database is currently unavailable. Please verify MongoDB connection.');
    error.statusCode = 503;
    throw error;
  }
};

const listPublicCredentials = async () => {
  if (!getIsConnected()) return [];
  return Credential.find({ isVerified: true }).sort({ createdAt: -1 }).lean();
};

const listAllCredentials = async () => {
  requireDbConnected();
  return Credential.find({}).sort({ createdAt: -1 }).lean();
};

const getCredentialById = async (id) => {
  requireDbConnected();
  return Credential.findById(id).lean();
};

const createCredential = async (payload) => {
  requireDbConnected();
  return Credential.create(payload);
};

const updateCredential = async (id, payload) => {
  requireDbConnected();
  return Credential.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
};

const deleteCredential = async (id) => {
  requireDbConnected();
  return Credential.findByIdAndDelete(id);
};

module.exports = {
  createCredential,
  deleteCredential,
  getCredentialById,
  listAllCredentials,
  listPublicCredentials,
  updateCredential,
};

