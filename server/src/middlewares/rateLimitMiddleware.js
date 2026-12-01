// Lightweight in-memory rate limiter for auth endpoints
const attempts = new Map();

export const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 30 } = {}) => {
  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const record = attempts.get(key);

    if (!record || now > record.resetAt) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again after a few minutes.'
      });
    }

    record.count += 1;
    next();
  };
};
