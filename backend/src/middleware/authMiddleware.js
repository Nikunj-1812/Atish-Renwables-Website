const jwt = require('jsonwebtoken');
const { ADMIN_COOKIE_NAME, isTokenRevoked, stripWrappingQuotes } = require('../services/authService');
const { sendError } = require('../utils/apiResponse');

const extractCookieToken = (cookieHeader = '') => {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === ADMIN_COOKIE_NAME) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
};

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;
    const token = bearerToken || extractCookieToken(req.headers.cookie);

    if (!token) {
      return sendError(res, {
        statusCode: 401,
        message: 'Authorization token is required.',
      });
    }

    const jwtSecret = stripWrappingQuotes(process.env.JWT_SECRET);
    if (!jwtSecret) {
      return sendError(res, {
        statusCode: 500,
        message: 'JWT secret is not configured.',
      });
    }

    const decoded = jwt.verify(token, jwtSecret);

    if (decoded.jti && isTokenRevoked(decoded.jti)) {
      return sendError(res, {
        statusCode: 401,
        message: 'Session has been logged out. Please sign in again.',
      });
    }

    if (decoded.role !== 'admin') {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied.',
      });
    }

    req.admin = decoded;
    return next();
  } catch {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or expired token.',
    });
  }
};

module.exports = {
  protect,
};