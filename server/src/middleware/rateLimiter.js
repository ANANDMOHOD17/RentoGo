import rateLimit from 'express-rate-limit';

/**
 * Standard JSON error response for rate-limited requests
 */
const rateLimitHandler = (message) => (req, res) => {
  return res.status(429).json({
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message
    }
  });
};

/**
 * General API rate limiter: 300 requests per 15 minutes per IP
 */
export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many requests from this IP address. Please try again later.')
});

/**
 * Authentication rate limiter: 10 attempts per 15 minutes per IP
 * Protects login and registration against credential stuffing and brute force
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many authentication attempts. Please wait 15 minutes before trying again.')
});

/**
 * Rental inquiry rate limiter: 10 submissions per 15 minutes per IP
 * Protects listing owners from automated contact form spam
 */
export const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many property inquiries sent. Please wait before submitting more messages.')
});

/**
 * Geocoding proxy rate limiter: 30 requests per minute per IP
 * Protects downstream Nominatim / OSM rate limits and prevents bill/DoS abuse
 */
export const geocodeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Geocoding rate limit reached. Please pause a moment before searching again.')
});
