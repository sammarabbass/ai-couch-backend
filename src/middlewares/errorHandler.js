const logger = require('../utils/logger');
const SystemLog = require('../models/SystemLog');

// eslint-disable-next-line no-unused-vars
async function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  logger.error(`${statusCode} - ${message} - ${req.method} ${req.originalUrl}`);

  try {
    await SystemLog.create({
      level: statusCode >= 500 ? 'error' : 'warn',
      message,
      meta: { stack: err.stack, details: err.details || null },
      route: req.originalUrl,
      statusCode,
      userId: req.user ? req.user._id : null,
    });
  } catch (logErr) {
    logger.error(`Failed to persist system log: ${logErr.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

module.exports = errorHandler;
