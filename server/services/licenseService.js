const sha256 = require('sha.js');
const dbService = require('./dbService');

/**
 * CRITICAL: This salt should be in environment variables in production!
 * Never expose secrets in code.
 * @deprecated Move to .env file
 */
const SALT = process.env.LICENSE_SALT || 'INVOICEGEN_SECRET_2025';

/**
 * Validate a license key string with input sanitization.
 * @param {string} key - The license key to validate
 * @returns {Promise<{valid: boolean, tier: string}>}
 */
async function validateKey(key) {
  // Input validation and sanitization
  if (!key || typeof key !== 'string') {
    return { valid: false, tier: 'free' };
  }

  // Trim whitespace and enforce strict format
  const trimmedKey = key.trim().toUpperCase();
  
  // Check length to prevent DoS
  if (trimmedKey.length > 50) {
    return { valid: false, tier: 'free' };
  }

  const pattern = /^INVPRO-([A-Z0-9]{8})-([0-9a-f]{8})$/;
  const match = pattern.exec(trimmedKey);
  
  if (!match) {
    return { valid: false, tier: 'free' };
  }

  const code = match[1];
  const suffix = match[2];
  
  // Validate using constant-time comparison to prevent timing attacks
  const hash = sha256('sha256').update(SALT + code).digest('hex');
  const expected = hash.slice(0, 8);
  
  // Constant-time comparison
  if (constantTimeCompare(expected, suffix)) {
    // Store validated license
    await dbService.saveLicense({ key: trimmedKey, tier: 'pro', validatedAt: new Date().toISOString() });
    return { valid: true, tier: 'pro' };
  }

  return { valid: false, tier: 'free' };
}

/**
 * Constant-time string comparison to prevent timing attacks.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function constantTimeCompare(a, b) {
  if (a.length !== b.length) {
    return false;
  }
  
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  
  return result === 0;
}

/**
 * Retrieves stored license info.
 * @returns {Promise<Object>}
 */
async function getLicense() {
  return dbService.getLicense();
}

module.exports = {
  validateKey,
  getLicense,
  SALT // Export for keygen only
};
