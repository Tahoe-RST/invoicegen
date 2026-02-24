const { join } = require('path');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');

let db = null;

/**
 * Initialize lowdb instance with error handling.
 * @returns {Promise<void>}
 */
async function initDb() {
  try {
    if (db) return; // Already initialized

    const file = join(__dirname, '../data/db.json');
    const adapter = new JSONFile(file);
    db = new Low(adapter);

    await db.read();
    db.data = db.data || { invoices: [], settings: {}, license: {} };
    await db.write();
  } catch (err) {
    console.error('Database initialization error:', err);
    throw new Error('Failed to initialize database');
  }
}

/**
 * Get all invoices.
 * @returns {Promise<Array>}
 */
async function getInvoices() {
  try {
    await initDb();
    return db.data.invoices || [];
  } catch (err) {
    console.error('Error fetching invoices:', err);
    throw err;
  }
}

/**
 * Save a new invoice.
 * @param {object} inv - Invoice object
 * @returns {Promise<object>} Saved invoice with ID
 */
async function saveInvoice(inv) {
  try {
    await initDb();
    const id = nanoid();
    const record = { id, createdAt: new Date().toISOString(), ...inv };
    db.data.invoices.push(record);
    await db.write();
    return record;
  } catch (err) {
    console.error('Error saving invoice:', err);
    throw err;
  }
}

/**
 * Delete an invoice by id.
 * @param {string} id - Invoice ID
 * @returns {Promise<void>}
 */
async function deleteInvoice(id) {
  try {
    await initDb();
    const initialLength = db.data.invoices.length;
    db.data.invoices = db.data.invoices.filter((i) => i.id !== id);
    
    if (db.data.invoices.length === initialLength) {
      throw new Error('Invoice not found');
    }

    await db.write();
  } catch (err) {
    console.error('Error deleting invoice:', err);
    throw err;
  }
}

/**
 * Save company settings.
 * @param {object} settings - Settings object
 * @returns {Promise<void>}
 */
async function saveSettings(settings) {
  try {
    await initDb();
    db.data.settings = settings;
    await db.write();
  } catch (err) {
    console.error('Error saving settings:', err);
    throw err;
  }
}

/**
 * Get company settings.
 * @returns {Promise<object>}
 */
async function getSettings() {
  try {
    await initDb();
    return db.data.settings || {};
  } catch (err) {
    console.error('Error getting settings:', err);
    throw err;
  }
}

/**
 * Save license info.
 * @param {object} lic - License object
 * @returns {Promise<void>}
 */
async function saveLicense(lic) {
  try {
    await initDb();
    db.data.license = lic;
    await db.write();
  } catch (err) {
    console.error('Error saving license:', err);
    throw err;
  }
}

/**
 * Get license info.
 * @returns {Promise<object>}
 */
async function getLicense() {
  try {
    await initDb();
    return db.data.license || {};
  } catch (err) {
    console.error('Error getting license:', err);
    throw err;
  }
}

module.exports = {
  getInvoices,
  saveInvoice,
  deleteInvoice,
  saveSettings,
  getSettings,
  saveLicense,
  getLicense
};
