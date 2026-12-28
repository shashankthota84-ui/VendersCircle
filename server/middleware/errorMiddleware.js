// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
// Includes ApiError class, fs.promises + Buffer error file logging, 404 handler, and global errorHandler
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '../logs');
const ERROR_LOG_FILE = path.join(LOG_DIR, 'error.log');

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const logErrorToFile = async (err, req) => {
  try {
    await fs.promises.mkdir(LOG_DIR, { recursive: true });
    const line = `[${new Date().toISOString()}] ${req?.method || 'SYS'} ${req?.originalUrl || ''} -> ${err.statusCode || 500}: ${err.message}\n`;
    await fs.promises.appendFile(ERROR_LOG_FILE, Buffer.from(line, 'utf8'));
  } catch (_) {}
};

const readErrorLogs = async () => {
  try {
    await fs.promises.mkdir(LOG_DIR, { recursive: true });
    const buffer = await fs.promises.readFile(ERROR_LOG_FILE);
    return buffer.toString('utf8').trim().split('\n').filter(Boolean).slice(-50);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
};

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier provided for ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((v) => v.message).join('. ');
  }

  if (process.env.NODE_ENV !== 'test') {
    logErrorToFile({ statusCode, message }, req);
    if (statusCode >= 500) console.error('[Server Error]', err);
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = { ApiError, notFound, errorHandler, readErrorLogs };
