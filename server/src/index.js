require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');
const { initWebSocket } = require('./websocket/socket');

if (!config.jwtSecret) {
  console.error('❌ JWT_SECRET is not set. Refusing to start — responder auth would be broken.');
  console.error('   Set it in server/.env (local) or as an env var (Docker/deployment).');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

// ── Trust proxy ──
// Required behind Nginx: without this, req.ip resolves to Nginx's container
// IP for every request (since Express ignores X-Forwarded-For by default),
// which would bucket all users together under the rate limiter.
app.set('trust proxy', 1);

// ── Middleware ──
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

// ── Routes ──
app.use('/api', routes);

// ── Health check ──
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// ── Error handler (must be last) ──
app.use(errorHandler);

// ── Start ──
async function start() {
  // Connect to MongoDB (skip if unavailable — useful for local dev without Docker)
  try {
    await mongoose.connect(config.mongoUri);
    console.log('🗄️  MongoDB connected');
  } catch (err) {
    console.warn('⚠️  MongoDB unavailable — running without persistence');
    console.warn('   Start MongoDB or set MONGO_URI env var');
  }

  // WebSocket (awaited: Redis adapter's pub/sub clients must connect first)
  await initWebSocket(server, app);

  server.listen(config.port, () => {
    console.log(`🚀 RapidResponse API on port ${config.port}`);
  });
}

start();

module.exports = app;
