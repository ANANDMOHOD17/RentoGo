/**
 * Security sanitization utilities for frontend client.
 */

/**
 * Escapes characters with special meaning in HTML to prevent XSS.
 * @param {string|any} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitizes URLs to ensure they only use http, https, or relative paths.
 * Prevents javascript: or data: URI XSS injection.
 * @param {string} url
 * @param {string} fallback
 * @returns {string}
 */
export function sanitizeUrl(url, fallback = '') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();

  // Allow relative URLs starting with / (excluding // which is protocol-relative)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Validates and sanitizes a return/redirect URL to prevent Open Redirect attacks.
 * Only permits strictly internal relative paths.
 * @param {string} url
 * @param {string} defaultUrl
 * @returns {string}
 */
export function sanitizeRedirectUrl(url, defaultUrl = '/') {
  if (!url || typeof url !== 'string') return defaultUrl;
  const trimmed = url.trim();

  // Must start with single / and not followed by / or \ (to prevent //evil.com or /\evil.com)
  if (/^\/[^/\\]/.test(trimmed) || trimmed === '/') {
    return trimmed;
  }

  return defaultUrl;
}
