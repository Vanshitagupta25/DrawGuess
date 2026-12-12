const { isDbReady } = require('../config/db');

function requireDb(_req, res, next) {
  if (isDbReady()) return next();
  res.set('Retry-After', '10');
  res.status(503).json({
    error: 'Database unavailable',
    message: 'MongoDB is not connected right now. Please try again in a few seconds.',
  });
}

module.exports = requireDb;
