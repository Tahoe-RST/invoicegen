const fs = require('fs').promises;
const path = require('path');
const puppeteer = require('puppeteer');

/**
 * Generates a PDF file from invoice data and template name.
 * @param {object} invoiceData - The invoice data object
 * @param {string} templateName - Template name ('default' or 'modern')
 * @param {boolean} pro - Whether user has Pro license
 * @returns {Promise<string>} URL to generated PDF file
 * @throws {Error} If PDF generation fails
 */
async function generatePdf(invoiceData, templateName, pro = false) {
  try {
    // Validate inputs
    if (!invoiceData || typeof invoiceData !== 'object') {
      throw new Error('Invalid invoice data');
    }

    if (!['default', 'modern'].includes(templateName)) {
      throw new Error('Invalid template name');
    }

    const templateFile = path.join(__dirname, '../templates', `${templateName}.html`);
    let html = await fs.readFile(templateFile, 'utf-8');

    // Remove watermark if pro
    if (pro) {
      html = html.replace(/<div class="watermark"[\s\S]*?<\/div>/g, '');
    }

    // Safe replacements with HTML escaping
    const escapeHtml = (text) => {
      if (!text) return '';
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    };

    const replacements = {
      '{{number}}': escapeHtml(invoiceData.number),
      '{{date}}': escapeHtml(invoiceData.date),
      '{{dueDate}}': escapeHtml(invoiceData.dueDate),
      '{{sellerName}}': escapeHtml(invoiceData.seller?.name),
      '{{sellerEmail}}': escapeHtml(invoiceData.seller?.email),
      '{{sellerAddress}}': escapeHtml(invoiceData.seller?.address),
      '{{sellerPhone}}': escapeHtml(invoiceData.seller?.phone),
      '{{clientName}}': escapeHtml(invoiceData.client?.name),
      '{{clientEmail}}': escapeHtml(invoiceData.client?.email),
      '{{clientAddress}}': escapeHtml(invoiceData.client?.address),
      '{{currency}}': escapeHtml(invoiceData.currency),
      '{{tax}}': escapeHtml(String(invoiceData.tax)),
      '{{notes}}': escapeHtml(invoiceData.notes)
    };

    Object.keys(replacements).forEach((key) => {
      html = html.split(key).join(replacements[key]);
    });

    // Build items table with safe HTML
    let itemsHtml = '';
    if (Array.isArray(invoiceData.items)) {
      invoiceData.items.forEach((item) => {
        itemsHtml += `<tr><td>${escapeHtml(item.description)}</td><td>${escapeHtml(String(item.quantity))}</td><td>${escapeHtml(String(item.unitPrice))}</td><td>${escapeHtml(String(item.lineTotal))}</td></tr>`;
      });
    }
    html = html.replace('{{items}}', itemsHtml);

    // Handle logo (base64 data URL is safe)
    if (invoiceData.seller?.logo && typeof invoiceData.seller.logo === 'string') {
      const logoHtml = `<img src="${invoiceData.seller.logo}" style="max-height:80px;" alt="Company Logo"/>`;
      html = html.replace('{{logo}}', logoHtml);
    } else {
      html = html.replace('{{logo}}', '');
    }

    const outputFileName = `${escapeHtml(invoiceData.number)}.pdf`;
    const outputPath = path.join(__dirname, '../output', outputFileName);

    // Launch Puppeteer with proper error handling
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      await page.pdf({ path: outputPath, format: 'A4' });

      return `/output/${outputFileName}`;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  } catch (err) {
    console.error('PDF generation failed:', err);
    throw new Error(`PDF generation error: ${err.message}`);
  }
}

module.exports = {
  generatePdf
};
