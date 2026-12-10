const { sendSuccess } = require('../utils/apiResponse');
const { getIsConnected } = require('../config/db');

const getHealthStatus = (req, res) => {
  const dbConnected = getIsConnected();

  return sendSuccess(res, {
    statusCode: 200,
    message: 'API is healthy',
    data: {
      status: 'ok',
      database: dbConnected ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};

module.exports = {
  getHealthStatus,
};