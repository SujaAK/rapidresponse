/**
 * Redis-backed sliding-window-ish rate limiter.
 *
 * Why Redis and not in-memory: with 3+ load-balanced server replicas, an
 * in-memory counter is per-process. A client bouncing across replicas via
 * Nginx would get MAX_REQUESTS per replica, not per client — silently
 * multiplying the real limit by the replica count. Redis makes the counter
 * shared across every instance.
 *
 * Falls back to an in-memory counter (with a console warning) if Redis is
 * unavailable, so local dev without Docker still works — but note that
 * fallback has the same per-instance limitation described above.
 */
const Redis = require('ioredis');
const config = require('../config');

const WINDOW_SECONDS = 60; // 1 minute
const MAX_REQUESTS = 60;   // per IP, across the whole cluster

let redis = null;
try {
  redis = new Redis(config.redisUrl, { maxRetriesPerRequest: 3, lazyConnect: true });
  redis.connect().catch(() => {
    console.warn('⚠️  Redis unavailable — rate limiter using in-memory fallback (per-instance only)');
    redis = null;
  });
} catch {
  console.warn('⚠️  Redis unavailable — rate limiter using in-memory fallback (per-instance only)');
}

// In-memory fallback store (only used if Redis is down)
const fallbackStore = new Map();

function checkFallback(ip) {
  const now = Date.now();
  const record = fallbackStore.get(ip) || { count: 0, start: now };
  if (now - record.start > WINDOW_SECONDS * 1000) {
    record.count = 1;
    record.start = now;
  } else {
    record.count++;
  }
  fallbackStore.set(ip, record);
  return record.count;
}

async function rateLimiter(req, res, next) {
  const ip = req.ip;

  try {
    if (redis) {
      const key = `ratelimit:${ip}`;
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, WINDOW_SECONDS);
      }
      if (count > MAX_REQUESTS) {
        return res.status(429).json({ error: 'Too many requests. Please try again later.' });
      }
      return next();
    }
  } catch (err) {
    console.warn('⚠️  Redis rate-limit check failed, falling back to in-memory:', err.message);
  }

  // Fallback path (Redis down or threw)
  const count = checkFallback(ip);
  if (count > MAX_REQUESTS) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
  next();
}

module.exports = rateLimiter;
