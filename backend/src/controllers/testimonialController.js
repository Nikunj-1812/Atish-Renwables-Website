const {
  createTestimonial: createTestimonialRecord,
  deleteTestimonial: deleteTestimonialRecord,
  getTestimonialById,
  listAllTestimonials,
  listPublicTestimonials,
  updateTestimonial: updateTestimonialRecord,
} = require('../services/testimonialService');
const { isValidObjectId, validateTestimonialPayload } = require('../utils/requestValidators');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const normalizeTestimonial = (item) => ({
  _id: item._id,
  clientName: item.clientName,
  roleOrCompany: item.roleOrCompany || '',
  location: item.location || '',
  projectCategory: item.projectCategory || '',
  systemSizeKw: item.systemSizeKw ?? null,
  quote: item.quote,
  rating: item.rating ?? 5,
  imageUrl: item.imageUrl || '',
  isVerified: Boolean(item.isVerified),
  createdAt: item.createdAt,
});

const getTestimonials = async (req, res) => {
  try {
    const items = await listPublicTestimonials();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Verified testimonials fetched successfully.',
      data: {
        testimonials: items.map(normalizeTestimonial),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to fetch testimonials.',
    });
  }
};

const getAdminTestimonials = async (req, res) => {
  try {
    const items = await listAllTestimonials();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'All testimonials fetched successfully.',
      data: {
        testimonials: items.map(normalizeTestimonial),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to fetch testimonials.',
    });
  }
};

const createTestimonial = async (req, res) => {
  try {
    const errors = validateTestimonialPayload(req.body);
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid testimonial payload.',
        errors,
      });
    }

    const created = await createTestimonialRecord({
      clientName: req.body.clientName.trim(),
      roleOrCompany: typeof req.body.roleOrCompany === 'string' ? req.body.roleOrCompany.trim() : '',
      location: typeof req.body.location === 'string' ? req.body.location.trim() : '',
      projectCategory: typeof req.body.projectCategory === 'string' ? req.body.projectCategory.trim() : '',
      systemSizeKw:
        req.body.systemSizeKw !== undefined && req.body.systemSizeKw !== null && req.body.systemSizeKw !== ''
          ? Number(req.body.systemSizeKw)
          : null,
      quote: req.body.quote.trim(),
      rating: req.body.rating !== undefined && req.body.rating !== '' ? Number(req.body.rating) : 5,
      imageUrl: typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() : '',
      isVerified: req.body.isVerified === undefined ? true : req.body.isVerified === true || req.body.isVerified === 'true',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Testimonial created successfully.',
      data: normalizeTestimonial(created),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to create testimonial.',
    });
  }
};

const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, { statusCode: 400, message: 'Invalid testimonial id.' });
    }

    const errors = validateTestimonialPayload(req.body, { partial: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid testimonial payload.',
        errors,
      });
    }

    const existing = await getTestimonialById(id);
    if (!existing) {
      return sendError(res, { statusCode: 404, message: 'Testimonial not found.' });
    }

    const allowedUpdate = {};
    if (req.body.clientName !== undefined) allowedUpdate.clientName = req.body.clientName.trim();
    if (req.body.roleOrCompany !== undefined) allowedUpdate.roleOrCompany = String(req.body.roleOrCompany || '').trim();
    if (req.body.location !== undefined) allowedUpdate.location = String(req.body.location || '').trim();
    if (req.body.projectCategory !== undefined) allowedUpdate.projectCategory = String(req.body.projectCategory || '').trim();
    if (req.body.systemSizeKw !== undefined) {
      allowedUpdate.systemSizeKw =
        req.body.systemSizeKw !== null && req.body.systemSizeKw !== '' ? Number(req.body.systemSizeKw) : null;
    }
    if (req.body.quote !== undefined) allowedUpdate.quote = req.body.quote.trim();
    if (req.body.rating !== undefined && req.body.rating !== '') allowedUpdate.rating = Number(req.body.rating);
    if (req.body.imageUrl !== undefined) allowedUpdate.imageUrl = String(req.body.imageUrl || '').trim();
    if (req.body.isVerified !== undefined) {
      allowedUpdate.isVerified = req.body.isVerified === true || req.body.isVerified === 'true';
    }

    const updated = await updateTestimonialRecord(id, allowedUpdate);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Testimonial updated successfully.',
      data: normalizeTestimonial(updated),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to update testimonial.',
    });
  }
};

const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, { statusCode: 400, message: 'Invalid testimonial id.' });
    }

    const deleted = await deleteTestimonialRecord(id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Testimonial not found.' });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Testimonial deleted successfully.',
      data: { id },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to delete testimonial.',
    });
  }
};

module.exports = {
  createTestimonial,
  deleteTestimonial,
  getAdminTestimonials,
  getTestimonials,
  normalizeTestimonial,
  updateTestimonial,
};

