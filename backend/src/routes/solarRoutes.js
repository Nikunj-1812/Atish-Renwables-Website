const express = require('express');

const {
  calculateSolarEstimate,
  downloadPdfReport,
  emailReport,
} = require('../controllers/solarCalculatorController');
const {
  emailReportLimiter,
  pdfLimiter,
  solarLimiter,
} = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/calculate', solarLimiter, calculateSolarEstimate);
router.get('/download-pdf', pdfLimiter, downloadPdfReport);
router.post('/email-report', emailReportLimiter, emailReport);

module.exports = router;