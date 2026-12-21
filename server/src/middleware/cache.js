import { getCache, setCache, isRedisConnected } from '../config/redis.js';

/**
 * Redis cache-aside middleware for public GET endpoints.
 * Adds X-Cache (HIT | MISS | BYPASS) and X-Redis-Status headers.
 */
export function cacheMiddleware(keyPrefix, ttlSeconds = 300) {
  return async (req, res, next) => {
    res.set('X-Redis-Status', isRedisConnected() ? 'connected' : 'fallback');

    if (req.query.nocache === 'true') {
      res.set('X-Cache', 'BYPASS');
      return next();
    }

    const cacheKey = `${keyPrefix}:${req.originalUrl}`;
    const cached = await getCache(cacheKey);

    if (cached !== null) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    res.set('X-Cache', 'MISS');
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        setCache(cacheKey, body, ttlSeconds);
      }
      return originalJson(body);
    };

    return next();
  };
}
