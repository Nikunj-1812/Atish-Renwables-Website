const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, configureCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { sendError, sendSuccess } = require('../utils/apiResponse');
const { MIME_TO_EXT, detectImageMimeFromMagicBytes } = require('../utils/sanitize');

const uploadImage = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return sendError(res, {
        statusCode: 400,
        message: 'Image file is required.',
      });
    }

    const detectedMime = detectImageMimeFromMagicBytes(req.file.buffer);
    if (!detectedMime) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid image file signature. Only genuine JPEG, PNG, WebP, and GIF images are accepted.',
      });
    }

    if (!isCloudinaryConfigured()) {
      if (process.env.NODE_ENV === 'production') {
        return sendError(res, {
          statusCode: 500,
          message: 'Local file upload fallback is disabled in production. Cloudinary is required.',
        });
      }

      const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });

      const fileExtension = MIME_TO_EXT[detectedMime] || 'jpg';
      const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      await fs.writeFile(filePath, req.file.buffer);

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Image uploaded successfully.',
        data: {
          secureUrl: `/uploads/${fileName}`,
          publicId: fileName,
          width: null,
          height: null,
        },
      });
    }

    configureCloudinary();
    const base64Image = `data:${detectedMime};base64,${req.file.buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(base64Image, {
      folder: 'atish-website',
      resource_type: 'image',
      quality: 'auto:good',
      fetch_format: 'auto',
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Image uploaded successfully.',
      data: {
        secureUrl: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to upload image.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

module.exports = {
  uploadImage,
};