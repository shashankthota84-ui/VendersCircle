// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
// Covers Module 5 (Error Logging) & Module 6 (Node.js fs Module, Buffer, async/await)
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '../logs');
const ERROR_LOG_FILE = path.join(LOG_DIR, 'error.log');

const ensureLogDir = async () => {
  await fs.promises.mkdir(LOG_DIR, { recursive: true });
};

/**
 * Append an error entry to server/logs/error.log using Buffer + fs.promises
 */
const logErrorToFile = async (err, req) => {
  try {
    await ensureLogDir();
    const line = `[${new Date().toISOString()}] ${req?.method || 'SYS'} ${req?.originalUrl || ''} -> ${err.statusCode || 500}: ${err.message}\n`;
    const buf = Buffer.from(line, 'utf8');
    await fs.promises.appendFile(ERROR_LOG_FILE, buf);
  } catch (_) {
    // Do not crash request flow if disk logging fails
  }
};

/**
 * Read error log file asynchronously using fs.promises.readFile and Buffer
 */
const readErrorLogs = async () => {
  try {
    await ensureLogDir();
    const buffer = await fs.promises.readFile(ERROR_LOG_FILE);
    return buffer.toString('utf8').trim().split('\n').filter(Boolean).slice(-50);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
};

module.exports = { logErrorToFile, readErrorLogs, ERROR_LOG_FILE };
