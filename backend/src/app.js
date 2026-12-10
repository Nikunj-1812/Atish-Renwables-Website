const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const routes = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const { apiGeneralLimiter } = require('./middleware/rateLimiters');
const { parseAllowedOrigins } = require('./config/env');
const { sendSuccess } = require('./utils/apiResponse');

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);

const isAllowedOrigin = (origin) => {
  if (!origin || allowedOrigins.includes(origin)) {
    return true;
  }

  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    const err = new Error('CORS not allowed for this origin');
    err.statusCode = 403;
    return callback(err);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  sendSuccess(res, {
    statusCode: 200,
    message: 'Server is running',
    data: { status: 'Backend is healthy and ready for requests.' },
  });
});

app.get('/api', (req, res) => {
  sendSuccess(res, {
    statusCode: 200,
    message: 'API is running',
    data: { version: '1.0.0' },
  });
});

app.use('/api/v1', apiGeneralLimiter, routes);
app.use('/api', apiGeneralLimiter, routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;