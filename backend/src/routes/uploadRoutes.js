const express = require('express');

const { uploadImage } = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/authMiddleware');
const { uploadLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.use(protect);
router.post('/', uploadLimiter, upload.single('image'), uploadImage);

module.exports = router;