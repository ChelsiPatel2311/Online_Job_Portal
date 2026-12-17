/**
 * rateLimit — small fixed-window in-memory rate limiter (no new dependency).
 *
 * Reuses the project's existing middleware style (module.exports = fn) and
 * keys buckets by authenticated user when available, otherwise by client IP.
 * Used to protect the AI chat endpoints from abuse.
 *
 * Usage: router.post('/message', rateLimit({ windowMs: 60000, max: 20 }), handler)
 */

const buckets = new Map(); // key -> { count, resetAt }

// Periodic sweep so idle keys never leak memory.
const SWEEP_EVERY_MS = 5 * 60 * 1000;
let lastSweep = Date.now();
const sweep = () => {
  const now = Date.now();
  if (now - lastSweep < SWEEP_EVERY_MS) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
};

const rateLimit = ({ windowMs = 60_000, max = 20, message } = {}) => {
  return (req, res, next) => {
    try {
      sweep();
      const now = Date.now();
      const key = req.user?.userId ? `u:${req.user.userId}` : `ip:${req.ip || req.socket?.remoteAddress || 'unknown'}`;

      let bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        bucket = { count: 0, resetAt: now + windowMs };
        buckets.set(key, bucket);
      }
      bucket.count += 1;

      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));

      if (bucket.count > max) {
        return res.status(429).json({
          success: false,
          code: 'RATE_LIMITED',
          message:
            message ||
            `Too many messages. Please wait ${retryAfterSec} second${retryAfterSec === 1 ? '' : 's'} and try again.`,
        });
      }
      return next();
    } catch {
      return next(); // never block chat because of the limiter itself
    }
  };
};

module.exports = rateLimit;
