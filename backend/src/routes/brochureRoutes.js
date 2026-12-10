const express = require('express');

const { downloadBrochure } = require('../controllers/brochureController');
const { brochureLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.get('/download', brochureLimiter, downloadBrochure);

module.exports = router;