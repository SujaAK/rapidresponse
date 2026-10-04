const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const Redis = require('ioredis');
const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Initialise Socket.IO on the HTTP server, with a Redis adapter so events
 * broadcast from one replica (e.g. server-1 emitting 'incident:new') reach
 * clients connected to ANY replica, not just that one. Without this, each
 * of the 3 load-balanced instances runs an isolated Socket.IO server and
 * clients only see updates that happen to originate from their own instance.
 *
 * Returns a promise because the Redis pub/sub clients need to connect
 * before the adapter is safe to use.
 */
async function initWebSocket(httpServer, app) {
  const io = new Server(httpServer, {
    cors: { origin: config.corsOrigin, methods: ['GET', 'POST'] },
  });

  try {
    const pubClient = new Redis(config.redisUrl);
    const subClient = pubClient.duplicate();

    await Promise.all([
      new Promise((resolve, reject) => {
        pubClient.on('connect', resolve);
        pubClient.on('error', reject);
      }),
      new Promise((resolve, reject) => {
        subClient.on('connect', resolve);
        subClient.on('error', reject);
      }),
    ]);

    io.adapter(createAdapter(pubClient, subClient));
    console.log('🔌 Socket.IO Redis adapter connected — events sync across replicas');
  } catch (err) {
    console.warn('⚠️  Redis adapter unavailable — Socket.IO running single-instance only');
    console.warn('   Live updates will NOT sync across replicas until Redis is reachable');
  }

  // Store io instance on the Express app so controllers can broadcast
  app.set('io', io);

  // Optional auth at handshake: the Dashboard connects with a token
  // (responder), the Track page connects with none (citizen). An invalid
  // token is treated the same as no token — it doesn't reject the
  // connection, since citizens are never expected to have one at all.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        socket.responder = jwt.verify(token, config.jwtSecret);
      } catch {
        // Invalid/expired token — connect as unauthenticated rather than
        // reject, matching how a citizen connection looks.
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(`⚡ Client connected: ${socket.id}${socket.responder ? ' (responder)' : ''}`);

    // Only verified responders get the general live feed — this is what
    // incident.controller.js broadcasts 'incident:new'/'incident:updated'/
    // 'incident:removed' to. Without this room, every connected socket
    // (including unauthenticated citizens on the Track page) received
    // every incident's full data in real time, regardless of relevance.
    if (socket.responder) {
      socket.join('responders');
    }

    // A citizen can join a room scoped to their own tracking ID — this
    // is how updates for just their incident reach them, instead of
    // receiving the global feed and filtering client-side.
    socket.on('track:join', (trackingId) => {
      socket.join(`track:${trackingId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Disconnected: ${socket.id}`);
    });
  });

  return io;
}

module.exports = { initWebSocket };
