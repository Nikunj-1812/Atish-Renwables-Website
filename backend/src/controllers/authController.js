const { validateLoginPayload } = require('../utils/requestValidators');
const {
  ADMIN_COOKIE_NAME,
  authenticateAdmin,
  revokeToken,
} = require('../services/authService');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  };
};

const loginAdmin = async (req, res) => {
  try {
    const errors = validateLoginPayload(req.body);

    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'username and password are required.',
        errors,
      });
    }

    const { username, password } = req.body;
    const token = await authenticateAdmin({ username, password });

    res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions());

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful.',
      data: {
        token,
        admin: {
          username: String(username).trim(),
          role: 'admin',
        },
      },
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;

    return sendError(res, {
      statusCode,
      message: error.message || 'Failed to login admin.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const getCurrentAdmin = (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Session is valid.',
    data: {
      admin: {
        username: req.admin?.username || 'admin',
        role: req.admin?.role || 'admin',
      },
    },
  });
};

const logoutAdmin = (req, res) => {
  if (req.admin?.jti) {
    revokeToken(req.admin.jti, req.admin.exp);
  }

  const clearOpts = getCookieOptions();
  delete clearOpts.maxAge;
  res.clearCookie(ADMIN_COOKIE_NAME, clearOpts);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logout successful.',
    data: { loggedOut: true },
  });
};

module.exports = {
  getCurrentAdmin,
  logoutAdmin,
  loginAdmin,
};