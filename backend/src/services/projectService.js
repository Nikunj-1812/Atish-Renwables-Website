const Project = require('../models/Project');
const { escapeRegex } = require('../utils/escapeRegex');
const { getIsConnected } = require('../config/db');
const { defaultProjects } = require('../utils/defaultData');

const requireDbConnected = () => {
  if (!getIsConnected()) {
    const error = new Error('Database is currently unavailable. Please verify MongoDB connection.');
    error.statusCode = 503;
    throw error;
  }
};

const buildProjectQuery = ({ search, category, megaProject } = {}) => {
  const query = {};

  if (search) {
    const escapedSearch = escapeRegex(search);
    query.$or = [
      { projectName: { $regex: escapedSearch, $options: 'i' } },
      { location: { $regex: escapedSearch, $options: 'i' } },
      { city: { $regex: escapedSearch, $options: 'i' } },
      { district: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = String(category).trim();
  }

  if (megaProject === true || megaProject === 'true') {
    query.isMegaProject = true;
  }

  return query;
};

const filterFallbackProjects = ({ search, category, megaProject } = {}) => {
  const term = String(search || '').trim().toLowerCase();
  const cat = String(category || '').trim().toLowerCase();
  const megaOnly = megaProject === true || megaProject === 'true';

  return defaultProjects
    .map((p, idx) => ({ _id: `default-${idx + 1}`, ...p }))
    .filter((p) => {
      if (cat && String(p.category || '').toLowerCase() !== cat) return false;
      if (megaOnly && !p.isMegaProject) return false;
      if (term) {
        const hay = `${p.projectName} ${p.location} ${p.city} ${p.district}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    })
    .sort((a, b) => Number(Boolean(b.isMegaProject)) - Number(Boolean(a.isMegaProject)));
};

const listProjects = async (filters = {}) => {
  if (!getIsConnected()) {
    return filterFallbackProjects(filters);
  }
  const query = buildProjectQuery(filters);
  const projects = await Project.find(query).sort({ isMegaProject: -1, createdAt: -1 }).lean();
  return projects;
};

const getProjectById = async (id) => {
  requireDbConnected();
  return Project.findById(id).lean();
};

const createProject = async (payload) => {
  requireDbConnected();
  return Project.create(payload);
};

const updateProject = async (id, payload) => {
  requireDbConnected();
  return Project.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
};

const deleteProject = async (id) => {
  requireDbConnected();
  return Project.findByIdAndDelete(id);
};

const deleteAllProjects = async () => {
  requireDbConnected();
  const result = await Project.deleteMany({});
  return { deletedCount: result.deletedCount || 0 };
};

const seedDefaultProjects = async () => {
  requireDbConnected();
  const existing = await Project.find({}).select('projectName').lean();
  const existingNames = new Set(existing.map((p) => p.projectName));
  const missing = defaultProjects.filter((p) => !existingNames.has(p.projectName));

  if (missing.length === 0) {
    return { insertedCount: 0 };
  }

  const inserted = await Project.insertMany(missing);
  return { insertedCount: inserted.length };
};

module.exports = {
  createProject,
  deleteAllProjects,
  deleteProject,
  getProjectById,
  listProjects,
  seedDefaultProjects,
  updateProject,
};