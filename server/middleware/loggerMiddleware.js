// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
// Covers Module 5 (Custom Middleware & Middleware Execution Flow)
const requestLogger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'test') {
      const ms = Date.now() - start;
      console.log(`[HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
    }
  });
  next();
};

module.exports = requestLogger;
