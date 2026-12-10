const rateLimit = require('express-rate-limit');

const buildRateLimiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
      data: null,
      errors: [message],
    },
  });

const loginLimiter = buildRateLimiter(15 * 60 * 1000, 10, 'Too many login attempts. Please try again later.');
const contactLimiter = buildRateLimiter(15 * 60 * 1000, 30, 'Too many requests. Please try again later.');
const solarLimiter = buildRateLimiter(15 * 60 * 1000, 60, 'Too many requests. Please try again later.');
const vcardLimiter = buildRateLimiter(15 * 60 * 1000, 60, 'Too many requests. Please try again later.');
const pdfLimiter = buildRateLimiter(15 * 60 * 1000, 30, 'Too many PDF download requests. Please try again later.');
const emailReportLimiter = buildRateLimiter(15 * 60 * 1000, 15, 'Too many email report requests. Please try again later.');
const uploadLimiter = buildRateLimiter(15 * 60 * 1000, 40, 'Too many upload requests. Please try again later.');
const brochureLimiter = buildRateLimiter(15 * 60 * 1000, 40, 'Too many brochure download requests. Please try again later.');
const apiGeneralLimiter = buildRateLimiter(15 * 60 * 1000, 300, 'Rate limit exceeded. Please try again shortly.');

module.exports = {
  apiGeneralLimiter,
  brochureLimiter,
  contactLimiter,
  emailReportLimiter,
  loginLimiter,
  pdfLimiter,
  solarLimiter,
  uploadLimiter,
  vcardLimiter,
};