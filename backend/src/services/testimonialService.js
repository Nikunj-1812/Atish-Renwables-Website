const Testimonial = require('../models/Testimonial');
const { getIsConnected } = require('../config/db');

const requireDbConnected = () => {
  if (!getIsConnected()) {
    const error = new Error('Database is currently unavailable. Please verify MongoDB connection.');
    error.statusCode = 503;
    throw error;
  }
};

const listPublicTestimonials = async () => {
  if (!getIsConnected()) return [];
  return Testimonial.find({ isVerified: true }).sort({ createdAt: -1 }).lean();
};

const listAllTestimonials = async () => {
  requireDbConnected();
  return Testimonial.find({}).sort({ createdAt: -1 }).lean();
};

const getTestimonialById = async (id) => {
  requireDbConnected();
  return Testimonial.findById(id).lean();
};

const createTestimonial = async (payload) => {
  requireDbConnected();
  return Testimonial.create(payload);
};

const updateTestimonial = async (id, payload) => {
  requireDbConnected();
  return Testimonial.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
};

const deleteTestimonial = async (id) => {
  requireDbConnected();
  return Testimonial.findByIdAndDelete(id);
};

module.exports = {
  createTestimonial,
  deleteTestimonial,
  getTestimonialById,
  listAllTestimonials,
  listPublicTestimonials,
  updateTestimonial,
};

