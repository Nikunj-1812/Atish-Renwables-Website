const parseAllowedOrigins = (value) => {
  const isProduction = process.env.NODE_ENV === 'production';

  const prodDefaults = [
    'https://atish-renwables-admin.vercel.app',
    'https://atish-renwables-website.vercel.app',
    'https://atish-renewables-admin.vercel.app',
    'https://atish-renewables-website.vercel.app',
    'https://atish-renwables-website-5.onrender.com',
  ];

  const devDefaults = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
  ];

  const baseOrigins = isProduction ? prodDefaults : [...devDefaults, ...prodDefaults];

  if (!value) {
    return baseOrigins;
  }

  return Array.from(
    new Set([
      ...baseOrigins,
      ...value
        .split(',')
        .map((origin) => origin.trim().replace(/^(['"])(.*)\1$/, '$2').trim().replace(/\/+$/, ''))
        .filter((origin) => origin && origin !== '*'),
    ])
  );
};

const validateRequiredEnv = () => {
  const requiredVariables = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD_HASH'];
  const missingVariables = requiredVariables.filter((variable) => !process.env[variable]);

  if (missingVariables.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVariables.join(', ')}`);
  }
};

module.exports = {
  parseAllowedOrigins,
  validateRequiredEnv,
};