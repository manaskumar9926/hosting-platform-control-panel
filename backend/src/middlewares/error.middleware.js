import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Convert non-ApiError instances
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || error instanceof mongoose.Error ? 400 : 500;
    const message = error.message || 'Something went wrong';
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  logger.error(`${error.statusCode} - ${error.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  if (env.nodeEnv === 'development' && error.stack) {
    logger.error(`Stack trace: ${error.stack}`);
  }

  const response = {
    ...error,
    message: error.message,
    ...(env.nodeEnv === 'development' ? { stack: error.stack } : {})
  };

  res.status(error.statusCode).json(response);
};
