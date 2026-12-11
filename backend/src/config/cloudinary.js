const { v2: cloudinary } = require('cloudinary');

const cleanEnv = (value) =>
  String(value ?? '')
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2')
    .trim();

const getCloudinaryCredentials = () => ({
  cloudName: cleanEnv(process.env.CLOUDINARY_CLOUD_NAME),
  apiKey: cleanEnv(process.env.CLOUDINARY_API_KEY),
  apiSecret: cleanEnv(process.env.CLOUDINARY_API_SECRET),
});

const isCloudinaryConfigured = () => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  return Boolean(cloudName && apiKey && apiSecret);
};

const configureCloudinary = () => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  if (!cloudName || !apiKey || !apiSecret) {
    return false;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return true;
};

configureCloudinary();

module.exports = {
  cloudinary,
  configureCloudinary,
  isCloudinaryConfigured,
};
