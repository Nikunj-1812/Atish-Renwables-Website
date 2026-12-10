const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const ADMIN_COOKIE_NAME = 'atish_admin_token';
const revokedTokens = new Map();

const pruneRevokedTokens = () => {
  const now = Date.now();
  for (const [jti, expMs] of revokedTokens.entries()) {
    if (expMs <= now) {
      revokedTokens.delete(jti);
    }
  }
};

const revokeToken = (jti, expSeconds) => {
  if (!jti) return;
  pruneRevokedTokens();
  const expMs = expSeconds ? Number(expSeconds) * 1000 : Date.now() + 24 * 60 * 60 * 1000;
  revokedTokens.set(jti, expMs);
};

const isTokenRevoked = (jti) => {
  if (!jti) return false;
  pruneRevokedTokens();
  return revokedTokens.has(jti);
};

const constantTimeEqual = (a, b) => {
  const bufA = Buffer.from(String(a ?? ''), 'utf8');
  const bufB = Buffer.from(String(b ?? ''), 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
};

const stripWrappingQuotes = (value) =>
  String(value ?? '')
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2')
    .trim();

const authenticateAdmin = async ({ username, password }) => {
  const adminUsername = stripWrappingQuotes(process.env.ADMIN_USERNAME);
  const adminPasswordHash = stripWrappingQuotes(process.env.ADMIN_PASSWORD_HASH);
  const jwtSecret = stripWrappingQuotes(process.env.JWT_SECRET);

  if (!adminUsername || !adminPasswordHash || !jwtSecret) {
    const error = new Error('Authentication environment variables are not configured.');
    error.statusCode = 500;
    throw error;
  }

  const normalizedUsername = String(username || '').trim();
  const isUsernameMatch = constantTimeEqual(normalizedUsername, adminUsername);
  const isPasswordMatch = await bcrypt.compare(String(password || ''), adminPasswordHash);

  if (!isUsernameMatch || !isPasswordMatch) {
    const error = new Error('Invalid admin credentials.');
    error.statusCode = 401;
    throw error;
  }

  return jwt.sign(
    {
      role: 'admin',
      username: adminUsername,
      jti: crypto.randomUUID(),
    },
    jwtSecret,
    { expiresIn: '1d' }
  );
};

module.exports = {
  ADMIN_COOKIE_NAME,
  authenticateAdmin,
  isTokenRevoked,
  revokeToken,
  stripWrappingQuotes,
};