const express = require('express');
const router = express.Router();
const licenseService = require('../services/licenseService');

/**
 * Validate license key (POST /api/license/validate)
 */
router.post('/validate', async (req, res) => {
  try {
    const { key } = req.body;

    if (!key || typeof key !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid license key' });
    }

    // Validate key format and check against backend
    const result = await licenseService.validateKey(key);
    
    res.json(result);
  } catch (err) {
    console.error('License validation error:', err);
    res.status(500).json({ error: 'Validation failed. Please try again.' });
  }
});

/**
 * Get current license status (GET /api/license)
 */
router.get('/', async (req, res) => {
  try {
    const info = await licenseService.getLicense();
    
    if (!info) {
      return res.json({ valid: false, tier: 'free' });
    }

    res.json({ valid: true, tier: info.tier, validatedAt: info.validatedAt });
  } catch (err) {
    console.error('License retrieval error:', err);
    res.status(500).json({ error: 'Could not retrieve license status' });
  }
});

// retrieve stored license info
router.get('/', async (req, res) => {
  try {
    const info = await licenseService.getLicense();
    res.json(info || { valid: false, tier: 'free' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not retrieve license' });
  }
});

module.exports = router;