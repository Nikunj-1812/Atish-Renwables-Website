const multer = require('multer');
const { ALLOWED_IMAGE_MIMES } = require('../utils/sanitize');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype || !ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, WebP, and GIF image files are allowed.');
      err.statusCode = 400;
      return callback(err);
    }

    return callback(null, true);
  },
});

module.exports = upload;