const { Lead } = require('../models');
const {
  isValidObjectId,
  ALLOWED_STATUSES,
  validateLeadStatus,
  validateRequirementFilter,
} = require('../utils/requestValidators');
const { escapeRegex } = require('../utils/escapeRegex');
const { getIsConnected } = require('../config/db');

const requireDbConnected = () => {
  if (!getIsConnected()) {
    const error = new Error('Database is currently unavailable. Please verify MongoDB connection.');
    error.statusCode = 503;
    throw error;
  }
};

const toDateBoundary = (value, endOfDay = false) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (endOfDay) {
    date.setHours(23, 59, 59, 999);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
};

const buildLeadQuery = ({ requirement, status, search, dateFrom, dateTo }) => {
  const invalidRequirements = validateRequirementFilter(requirement);

  if (invalidRequirements) {
    const error = new Error('Invalid requirement filter.');
    error.statusCode = 400;
    error.meta = { allowedRequirements: invalidRequirements };
    throw error;
  }

  if (status && !ALLOWED_STATUSES.includes(String(status).trim())) {
    const error = new Error('Invalid status filter.');
    error.statusCode = 400;
    error.meta = { allowedStatuses: ALLOWED_STATUSES };
    throw error;
  }

  const query = {};

  if (requirement) {
    query.requirement = String(requirement).trim();
  }

  if (status) {
    query.status = String(status).trim();
  }

  const createdAt = {};
  const fromDate = toDateBoundary(dateFrom, false);
  const toDate = toDateBoundary(dateTo, true);

  if (fromDate) {
    createdAt.$gte = fromDate;
  }

  if (toDate) {
    createdAt.$lte = toDate;
  }

  if (Object.keys(createdAt).length > 0) {
    query.createdAt = createdAt;
  }

  if (search && String(search).trim()) {
    const escapedSearch = escapeRegex(String(search).trim());
    const searchRegex = new RegExp(escapedSearch, 'i');
    query.$or = [
      { name: searchRegex },
      { phone: searchRegex },
      { email: searchRegex },
      { city: searchRegex },
    ];
  }

  return query;
};

const resolveSort = (sortBy, sortOrder) => {
  const allowedSortFields = ['createdAt', 'name', 'monthlyBill', 'status', 'city'];
  const normalizedSortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const normalizedSortOrder = String(sortOrder || 'desc').toLowerCase() === 'asc' ? 1 : -1;

  return { [normalizedSortField]: normalizedSortOrder };
};

const getLeads = async ({
  requirement,
  status,
  search,
  dateFrom,
  dateTo,
  page = 1,
  limit = 10,
  sortBy = 'createdAt',
  sortOrder = 'desc',
}) => {
  const query = buildLeadQuery({ requirement, status, search, dateFrom, dateTo });
  const sort = resolveSort(sortBy, sortOrder);

  if (!getIsConnected()) {
    return {
      leads: [],
      pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (safePage - 1) * safeLimit;

  const [leads, total] = await Promise.all([
    Lead.find(query).sort(sort).skip(skip).limit(safeLimit).lean(),
    Lead.countDocuments(query),
  ]);

  return {
    leads,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

const getLeadById = async ({ id }) => {
  requireDbConnected();
  if (!isValidObjectId(id)) {
    const error = new Error('Invalid lead ID.');
    error.statusCode = 400;
    throw error;
  }

  return Lead.findById(id).lean();
};

const updateLeadById = async ({ id, status, notes }) => {
  requireDbConnected();
  if (!isValidObjectId(id)) {
    const error = new Error('Invalid lead ID.');
    error.statusCode = 400;
    throw error;
  }

  const updatePayload = {};

  if (status !== undefined) {
    const invalidStatus = validateLeadStatus(status);

    if (invalidStatus === 'required') {
      const error = new Error('Status is required.');
      error.statusCode = 400;
      throw error;
    }

    if (invalidStatus) {
      const error = new Error('Invalid status value.');
      error.statusCode = 400;
      error.meta = { allowedStatuses: invalidStatus };
      throw error;
    }

    updatePayload.status = String(status).trim();
  }

  if (notes !== undefined) {
    if (typeof notes !== 'string') {
      const error = new Error('Notes must be a string.');
      error.statusCode = 400;
      throw error;
    }

    updatePayload.notes = notes.trim();
  }

  if (Object.keys(updatePayload).length === 0) {
    const error = new Error('No valid fields provided for update.');
    error.statusCode = 400;
    throw error;
  }

  const existingLead = await Lead.findById(id);

  if (!existingLead) {
    return null;
  }

  if (updatePayload.status && existingLead.status !== updatePayload.status) {
    const nextHistory = Array.isArray(existingLead.statusHistory) ? [...existingLead.statusHistory] : [];
    nextHistory.push({ status: updatePayload.status, changedAt: new Date() });
    updatePayload.statusHistory = nextHistory;
  }

  return Lead.findByIdAndUpdate(
    id,
    updatePayload,
    { new: true, runValidators: true }
  );
};

const getLeadStats = async () => {
  if (!getIsConnected()) {
    return {
      totalLeads: 0,
      todayLeads: 0,
      monthlyLeads: 0,
      convertedLeads: 0,
      conversionRate: 0,
    };
  }

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalLeads, todayLeads, monthlyLeads, convertedLeads] = await Promise.all([
    Lead.countDocuments({}),
    Lead.countDocuments({ createdAt: { $gte: startOfToday } }),
    Lead.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Lead.countDocuments({ status: 'converted' }),
  ]);

  const conversionRate = totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(2)) : 0;

  return {
    totalLeads,
    todayLeads,
    monthlyLeads,
    convertedLeads,
    conversionRate,
  };
};

const getLeadsForExport = async ({ requirement, status, search, dateFrom, dateTo, sortBy, sortOrder }) => {
  const query = buildLeadQuery({ requirement, status, search, dateFrom, dateTo });
  const sort = resolveSort(sortBy, sortOrder);
  if (!getIsConnected()) {
    return [];
  }

  return Lead.find(query).sort(sort).lean();
};

const deleteLeadById = async ({ id }) => {
	requireDbConnected();
	if (!isValidObjectId(id)) {
		const error = new Error('Invalid lead ID.');
		error.statusCode = 400;
		throw error;
	}

	return Lead.findByIdAndDelete(id);
};

const deleteAllLeads = async () => {
	requireDbConnected();
	const result = await Lead.deleteMany({});
	return { deletedCount: result.deletedCount || 0 };
};

module.exports = {
  deleteAllLeads,
  deleteLeadById,
  getLeadById,
  getLeadStats,
  getLeadsForExport,
  getLeads,
  updateLeadById,
};