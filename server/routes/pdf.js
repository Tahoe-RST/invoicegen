const express = require('express');
const router = express.Router();
const pdfService = require('../services/pdfService');
const licenseService = require('../services/licenseService');

/**
 * Generate PDF from invoice data (POST /api/pdf/generate)
 */
router.post('/generate', async (req, res) => {
  try {
    const { invoiceData, template } = req.body;

    // Validate input
    if (!invoiceData || typeof invoiceData !== 'object') {
      return res.status(400).json({ error: 'Missing invoice data' });
    }

    if (!template || typeof template !== 'string') {
      return res.status(400).json({ error: 'Missing template' });
    }

    // Validate template choice
    if (!['default', 'modern'].includes(template)) {
      return res.status(400).json({ error: 'Invalid template' });
    }

    // Check license for modern template
    const lic = await licenseService.getLicense();
    const isPro = lic && lic.tier === 'pro';

    if (template === 'modern' && !isPro) {
      return res.status(403).json({ error: 'Modern template requires Pro license' });
    }

    // Generate PDF
    try {
      const url = await pdfService.generatePdf(invoiceData, template, isPro);
      res.json({ url, success: true });
    } catch (pdfErr) {
      console.error('PDF generation error:', pdfErr);
      res.status(500).json({ error: 'Failed to generate PDF. Please try again.' });
    }
  } catch (err) {
    console.error('POST /pdf/generate error:', err);
    res.status(500).json({ error: 'PDF generation failed' });
  }
});

module.exports = router;