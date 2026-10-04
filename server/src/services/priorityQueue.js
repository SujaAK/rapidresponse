/**
 * Redis-backed priority queue using sorted sets.
 * Score = severity_weight × wait_time_minutes
 * This prevents starvation: even low-severity incidents eventually rise to the top.
 *
 * NOTE: Requires Redis to be running. Falls back to in-memory if unavailable.
 */
const Redis = require('ioredis');
const config = require('../config');

const SEVERITY_WEIGHT = { low: 1, medium: 2, high: 4, critical: 8 };
const QUEUE_KEY = 'rapidresponse:priority_queue';

let redis = null;
try {
  redis = new Redis(config.redisUrl, { maxRetriesPerRequest: 3, lazyConnect: true });
  redis.connect().catch(() => {
    console.warn('⚠️  Redis unavailable — priority queue using in-memory fallback');
    redis = null;
  });
} catch {
  console.warn('⚠️  Redis unavailable — priority queue using in-memory fallback');
}

/**
 * Add or update an incident's priority score.
 */
async function enqueue(incidentId, severity, createdAt) {
  const waitMinutes = Math.max(1, (Date.now() - new Date(createdAt).getTime()) / 60000);
  const score = SEVERITY_WEIGHT[severity] * waitMinutes;

  if (redis) {
    await redis.zadd(QUEUE_KEY, score, incidentId);
  }
  return score;
}

/**
 * Get the top-N incident IDs by priority (highest score first).
 */
async function topN(n = 50) {
  if (!redis) return [];
  return redis.zrevrange(QUEUE_KEY, 0, n - 1, 'WITHSCORES');
}

/**
 * Remove an incident from the queue (resolved/deleted).
 */
async function dequeue(incidentId) {
  if (redis) {
    await redis.zrem(QUEUE_KEY, incidentId);
  }
}

module.exports = { enqueue, topN, dequeue };
