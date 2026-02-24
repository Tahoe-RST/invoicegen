const express = require('express');
const router = express.Router();
const sanitizeHtml = require('sanitize-html');
const db = require('../services/dbService');
const licenseService = require('../services/licenseService');

/**
 * Validate and sanitize invoice data.
 * @param {object} invoice
 * @returns {object} sanitized invoice
 */
function sanitizeInvoice(invoice) {
  if (!invoice || typeof invoice !== 'object') {
    throw new Error('Invalid invoice data');
  }

  return {
    number: sanitizeHtml(String(invoice.number || ''), { allowedTags: [] }).trim(),
    date: String(invoice.date || ''),
    dueDate: String(invoice.dueDate || ''),
    currency: /^[A-Z]{3}$/.test(invoice.currency) ? invoice.currency : 'USD',
    tax: Math.min(Math.max(parseFloat(invoice.tax) || 0, 0), 100), // 0-100
    notes: sanitizeHtml(String(invoice.notes || ''), { allowedTags: [] }),
    template: ['default', 'modern'].includes(invoice.template) ? invoice.template : 'default',
    seller: {
      name: sanitizeHtml(String(invoice.seller?.name || ''), { allowedTags: [] }),
      email: sanitizeHtml(String(invoice.seller?.email || ''), { allowedTags: [] }),
      address: sanitizeHtml(String(invoice.seller?.address || ''), { allowedTags: [] }),
      phone: sanitizeHtml(String(invoice.seller?.phone || ''), { allowedTags: [] }),
      logo: invoice.seller?.logo ? String(invoice.seller.logo).substring(0, 100000) : null // limit base64 size
    },
    client: {
      name: sanitizeHtml(String(invoice.client?.name || ''), { allowedTags: [] }),
      email: sanitizeHtml(String(invoice.client?.email || ''), { allowedTags: [] }),
      address: sanitizeHtml(String(invoice.client?.address || ''), { allowedTags: [] })
    },
    items: Array.isArray(invoice.items) ? invoice.items.map(item => ({
      description: sanitizeHtml(String(item.description || ''), { allowedTags: [] }),
      quantity: Math.max(parseFloat(item.quantity) || 0, 0),
      unitPrice: Math.max(parseFloat(item.unitPrice) || 0, 0),
      lineTotal: parseFloat(item.lineTotal) || 0
    })) : []
  };
}

/**
 * List all invoices (GET /api/invoices)
 */
router.get('/', async (req, res) => {
  try {
    const invoices = await db.getInvoices();
    res.json(invoices);
  } catch (err) {
    console.error('GET /invoices error:', err);
    res.status(500).json({ error: 'Failed to load invoices' });
  }
});

/**
 * Save invoice (POST /api/invoices)
 */
router.post('/', async (req, res) => {
  try {
    const { invoice } = req.body;
    
    if (!invoice) {
      return res.status(400).json({ error: 'Missing invoice data' });
    }

    // Sanitize input
    let sanitized;
    try {
      sanitized = sanitizeInvoice(invoice);
    } catch (validationErr) {
      return res.status(400).json({ error: 'Invalid invoice format' });
    }

    // Check free tier limits (backend enforcement)
    const all = await db.getInvoices();
    const lic = await licenseService.getLicense();
    const isProLicensed = lic && lic.tier === 'pro';
    
    if (!isProLicensed && all.length >= 5) {
      return res.status(403).json({ error: 'Free tier limit (5 invoices) reached. Upgrade to Pro.' });
    }

    // Validate required fields
    if (!sanitized.number || !sanitized.date) {
      return res.status(400).json({ error: 'Invoice must have number and date' });
    }

    // Check template access
    if (sanitized.template === 'modern' && !isProLicensed) {
      return res.status(403).json({ error: 'Modern template requires Pro license' });
    }

    // Compute totals
    const subtotal = sanitized.items.reduce((sum, it) => sum + (it.quantity * it.unitPrice), 0);
    const taxAmount = (subtotal * sanitized.tax) / 100;
    const total = subtotal + taxAmount;
    
    sanitized.amount = total.toFixed(2);
    sanitized.status = 'saved';

    // Generate PDF for saved invoice
    let url = null;
    try {
      const pdfService = require('../services/pdfService');
      url = await pdfService.generatePdf(sanitized, sanitized.template, isProLicensed);
      sanitized.url = url;
    } catch (pdfErr) {
      console.error('PDF generation error:', pdfErr);
      // Don't fail the invoice save if PDF fails
      sanitized.url = null;
    }

    const saved = await db.saveInvoice(sanitized);
    res.status(201).json(saved);
  } catch (err) {
    console.error('POST /invoices error:', err);
    res.status(500).json({ error: 'Failed to save invoice' });
  }
});

/**
 * Delete invoice (DELETE /api/invoices/:id)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID format (nanoid format)
    if (!/^[A-Za-z0-9_-]{21}$/.test(id)) {
      return res.status(400).json({ error: 'Invalid invoice ID' });
    }

    await db.deleteInvoice(id);
    res.json({ success: true, message: 'Invoice deleted' });
  } catch (err) {
    console.error('DELETE /invoices/:id error:', err);
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

module.exports = router;
