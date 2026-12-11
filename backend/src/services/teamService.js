const Team = require('../models/Team');
const { escapeRegex } = require('../utils/escapeRegex');
const { getIsConnected } = require('../config/db');
const { defaultTeamMembers } = require('../utils/defaultData');

const requireDbConnected = () => {
  if (!getIsConnected()) {
    const error = new Error('Database is currently unavailable. Please verify MongoDB connection.');
    error.statusCode = 503;
    throw error;
  }
};

const buildTeamQuery = ({ search } = {}) => {
  const query = {};

  if (search) {
    const escapedSearch = escapeRegex(search);
    query.$or = [
      { name: { $regex: escapedSearch, $options: 'i' } },
      { role: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  return query;
};

const listTeamMembers = async (filters = {}) => {
  if (!getIsConnected()) {
    const term = String(filters?.search || '').trim().toLowerCase();
    return defaultTeamMembers
      .map((m, idx) => ({ _id: `default-team-${idx + 1}`, ...m }))
      .filter((m) => !term || `${m.name} ${m.role}`.toLowerCase().includes(term));
  }
  const query = buildTeamQuery(filters);
  return Team.find(query).sort({ createdAt: -1 }).lean();
};

const getTeamMemberById = async (id) => {
  requireDbConnected();
  return Team.findById(id).lean();
};

const createTeamMember = async (payload) => {
  requireDbConnected();
  return Team.create(payload);
};

const updateTeamMember = async (id, payload) => {
  requireDbConnected();
  return Team.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
};

const deleteTeamMember = async (id) => {
  requireDbConnected();
  return Team.findByIdAndDelete(id);
};

const deleteAllTeamMembers = async () => {
  requireDbConnected();
  const result = await Team.deleteMany({});
  return { deletedCount: result.deletedCount || 0 };
};

module.exports = {
  createTeamMember,
  deleteAllTeamMembers,
  deleteTeamMember,
  getTeamMemberById,
  listTeamMembers,
  updateTeamMember,
};