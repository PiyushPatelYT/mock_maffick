import Redis from 'ioredis';

let redisClient = null;
let redisReady = false;

/**
 * Initializes Redis client with graceful fallback if Redis is offline.
 */
export function initRedis() {
  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  redisClient = new Redis(url, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times) {
      if (times > 3) {
        return null; // Stop retrying aggressively; app continues with MongoDB
      }
      return Math.min(times * 500, 2000);
    },
  });

  redisClient.on('ready', () => {
    redisReady = true;
    console.log('[Redis] Connected & Ready');
  });

  redisClient.on('error', (err) => {
    if (redisReady) {
      console.warn('[Redis] Connection lost, falling back to MongoDB:', err.message);
    }
    redisReady = false;
  });

  redisClient.on('end', () => {
    redisReady = false;
  });

  return redisClient;
}

export function isRedisConnected() {
  return Boolean(redisClient && redisReady);
}

export async function getCache(key) {
  if (!isRedisConnected()) return null;
  try {
    const raw = await redisClient.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setCache(key, value, ttlSeconds = 300) {
  if (!isRedisConnected()) return false;
  try {
    await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch {
    return false;
  }
}

export async function invalidateCache(prefixes = ['maffick:']) {
  if (!isRedisConnected()) return 0;
  let deleted = 0;
  try {
    for (const prefix of prefixes) {
      const keys = await redisClient.keys(`${prefix}*`);
      if (keys.length > 0) {
        deleted += await redisClient.del(...keys);
      }
    }
  } catch {
    // Ignore cache invalidation errors when Redis is unavailable
  }
  return deleted;
}
