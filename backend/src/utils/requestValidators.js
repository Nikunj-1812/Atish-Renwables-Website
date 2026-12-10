const mongoose = require('mongoose');
const { isSafeHttpUrl, isSafeImageReference } = require('./sanitize');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[\d+\s()-]{7,20}$/;

const ALLOWED_REQUIREMENTS = ['industrial', 'commercial', 'residential'];
const ALLOWED_STATUSES = ['new', 'in_progress', 'contacted', 'converted', 'rejected'];
const ALLOWED_PROJECT_CATEGORIES = ['industrial', 'commercial', 'residential'];

const isNonEmptyString = (value, maxLength = 500) =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;

const validateLoginPayload = (body = {}) => {
  const errors = [];

  if (!isNonEmptyString(body.username, 120)) {
    errors.push('username');
  }

  if (!isNonEmptyString(body.password, 200)) {
    errors.push('password');
  }

  return errors;
};

const validateContactPayload = (body = {}) => {
  const errors = [];
  const { name, phone, email, city, requirement, monthlyBill, message } = body;

  if (!isNonEmptyString(name, 120)) errors.push('name');
  if (!isNonEmptyString(phone, 20) || !PHONE_REGEX.test(phone.trim())) errors.push('phone');
  if (!isNonEmptyString(email, 254) || !EMAIL_REGEX.test(email.trim())) errors.push('email');
  if (!isNonEmptyString(city, 120)) errors.push('city');
  if (!ALLOWED_REQUIREMENTS.includes(String(requirement || '').trim())) errors.push('requirement');

  if (monthlyBill !== undefined && monthlyBill !== null && monthlyBill !== '') {
    const parsedMonthlyBill = Number(monthlyBill);
    if (!Number.isFinite(parsedMonthlyBill) || parsedMonthlyBill < 0 || parsedMonthlyBill > 1e8) {
      errors.push('monthlyBill');
    }
  }

  if (message !== undefined && message !== null && typeof message !== 'string') {
    errors.push('message');
  } else if (typeof message === 'string' && message.trim().length > 2000) {
    errors.push('message');
  }

  return errors;
};

const validateRequirementFilter = (requirement) => {
  if (!requirement) {
    return null;
  }

  const normalizedRequirement = String(requirement).trim();

  if (!ALLOWED_REQUIREMENTS.includes(normalizedRequirement)) {
    return ALLOWED_REQUIREMENTS;
  }

  return null;
};

const validateLeadStatus = (status) => {
  if (!isNonEmptyString(status, 40)) {
    return 'required';
  }

  const normalizedStatus = String(status).trim();

  if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
    return ALLOWED_STATUSES;
  }

  return null;
};

const validateProjectPayload = (body = {}, { requireImageUrl = false, partial = false } = {}) => {
  const errors = [];
  const { projectName, imageUrl, location, city, district, category, systemSizeKw, description, caseStudy } = body;

  if (!partial || projectName !== undefined) {
    if (!isNonEmptyString(projectName, 160)) errors.push('projectName');
  }

  if (requireImageUrl) {
    if (!isNonEmptyString(imageUrl, 1000) || !isSafeImageReference(imageUrl)) errors.push('imageUrl');
  } else if (imageUrl !== undefined && imageUrl !== '' && (!isNonEmptyString(imageUrl, 1000) || !isSafeImageReference(imageUrl))) {
    errors.push('imageUrl');
  }

  if (!partial || location !== undefined) {
    if (!isNonEmptyString(location, 160)) errors.push('location');
  }
  if (!partial || city !== undefined) {
    if (!isNonEmptyString(city, 120)) errors.push('city');
  }
  if (!partial || district !== undefined) {
    if (!isNonEmptyString(district, 120)) errors.push('district');
  }
  if (!partial || category !== undefined) {
    if (!ALLOWED_PROJECT_CATEGORIES.includes(String(category || '').trim())) errors.push('category');
  }

  if (!partial || systemSizeKw !== undefined) {
    const parsedSystemSize = Number(systemSizeKw);
    if (systemSizeKw === undefined || systemSizeKw === '' || !Number.isFinite(parsedSystemSize) || parsedSystemSize <= 0 || parsedSystemSize > 1e6) {
      errors.push('systemSizeKw');
    }
  }

  if (!partial || description !== undefined) {
    if (!isNonEmptyString(description, 4000)) errors.push('description');
  }

  if (caseStudy !== undefined && caseStudy !== null) {
    if (typeof caseStudy !== 'string' || caseStudy.trim().length > 8000) {
      errors.push('caseStudy');
    }
  }

  return errors;
};

const validateTeamPayload = (body = {}, { requireImageUrl = false, partial = false } = {}) => {
  const errors = [];
  const { name, role, imageUrl, phone, email, virtualCardLink } = body;

  if (!partial || name !== undefined) {
    if (!isNonEmptyString(name, 120)) errors.push('name');
  }
  if (!partial || role !== undefined) {
    if (!isNonEmptyString(role, 120)) errors.push('role');
  }
  if (requireImageUrl) {
    if (!isNonEmptyString(imageUrl, 1000) || !isSafeImageReference(imageUrl)) errors.push('imageUrl');
  } else if (imageUrl !== undefined && imageUrl !== '' && (!isNonEmptyString(imageUrl, 1000) || !isSafeImageReference(imageUrl))) {
    errors.push('imageUrl');
  }

  if (phone !== undefined && phone !== null && phone !== '' && (!isNonEmptyString(phone, 20) || !PHONE_REGEX.test(phone.trim()))) {
    errors.push('phone');
  }

  if (email !== undefined && email !== null && email !== '' && (!isNonEmptyString(email, 254) || !EMAIL_REGEX.test(email.trim()))) {
    errors.push('email');
  }

  if (virtualCardLink !== undefined && virtualCardLink !== null && virtualCardLink !== '') {
    if (typeof virtualCardLink !== 'string' || virtualCardLink.trim().length > 1000 || !isSafeHttpUrl(virtualCardLink)) {
      errors.push('virtualCardLink');
    }
  }

  return errors;
};

const validateSolarPayload = (body = {}) => {
  const errors = [];
  const { pincode, monthlyElectricityBill, inputValue, name, phone, email } = body;

  if (!isNonEmptyString(pincode, 120)) {
    errors.push('pincode');
  }

  const billVal = inputValue !== undefined ? inputValue : monthlyElectricityBill;
  const parsedBill = Number(billVal);
  if (billVal === undefined || billVal === '' || !Number.isFinite(parsedBill) || parsedBill <= 0 || parsedBill > 1e8) {
    errors.push('inputValue');
  }

  if (name !== undefined && !isNonEmptyString(name, 120)) {
    errors.push('name');
  }

  if (phone !== undefined && (!isNonEmptyString(phone, 20) || !PHONE_REGEX.test(phone.trim()))) {
    errors.push('phone');
  }

  if (email !== undefined && email !== null && String(email).trim() !== '') {
    if (!isNonEmptyString(String(email), 254) || !EMAIL_REGEX.test(String(email).trim())) {
      errors.push('email');
    }
  }

  return errors;
};

const validateVCardPayload = (query = {}) => {
  const errors = [];

  if (!isNonEmptyString(query.name, 120)) errors.push('name');
  if (!isNonEmptyString(query.phone, 20)) errors.push('phone');
  if (!isNonEmptyString(query.email, 254) || !EMAIL_REGEX.test(query.email.trim())) errors.push('email');
  if (!isNonEmptyString(query.company, 120)) errors.push('company');

  return errors;
};

const isValidObjectId = (value) => mongoose.isValidObjectId(value);

module.exports = {
  ALLOWED_REQUIREMENTS,
  ALLOWED_PROJECT_CATEGORIES,
  ALLOWED_STATUSES,
  EMAIL_REGEX,
  isValidObjectId,
  validateContactPayload,
  validateLeadStatus,
  validateLoginPayload,
  validateProjectPayload,
  validateRequirementFilter,
  validateSolarPayload,
  validateTeamPayload,
  validateVCardPayload,
};