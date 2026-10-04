module.exports = {
  port: process.env.PORT || 4000,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/rapidresponse',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  // No hardcoded fallback on purpose — a missing JWT secret should fail
  // loudly at startup, not silently sign tokens with a guessable default.
  jwtSecret: process.env.JWT_SECRET,
};
