import React, { useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import ItemsTable from './ItemsTable';
import InvoicePreview from './InvoicePreview';
import LicenseModal from './LicenseModal';
import api from '../utils/api';
import { AppContext } from '../context/AppContext';

/**
 * Main form for creating and editing invoices.
 */
function InvoiceForm() {
  const { addInvoice, license, settings } = useContext(AppContext);

  const [data, setData] = useState({
    number: '',
    date: '',
    dueDate: '',
    seller: {
      name: '',
      email: '',
      address: '',
      phone: '',
      logo: null
    },
    client: { name: '', email: '', address: '' },
    items: [],
    currency: 'USD',
    tax: 0,
    notes: '',
    template: 'default'
  });

  const [showLicense, setShowLicense] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (settings && Object.keys(settings).length > 0) {
      setData((prev) => ({ ...prev, seller: { ...prev.seller, ...settings } }));
    }
  }, [settings]);

  useEffect(() => {
    generateNumber();
  }, []);

  /**
   * Generate unique invoice number for this session.
   */
  const generateNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 9000 + 1000);
    const prefix = `INV-${year}-${random}`;
    setData((d) => ({ ...d, number: prefix }));
  };

  const handleChange = (field, value) => {
    setData((d) => ({ ...d, [field]: value }));
  };

  const handleSellerChange = (field, value) => {
    setData((d) => ({ ...d, seller: { ...d.seller, [field]: value } }));
  };

  const handleClientChange = (field, value) => {
    setData((d) => ({ ...d, client: { ...d.client, [field]: value } }));
  };

  const handleItemsChange = (items) => {
    setData((d) => ({ ...d, items }));
  };

  const handleAddItem = () => {
    setData((d) => ({
      ...d,
      items: [...d.items, { description: '', quantity: 0, unitPrice: 0, lineTotal: 0 }]
    }));
  };

  const handleRemoveItem = (index) => {
    const items = data.items.filter((_, i) => i !== index);
    setData((d) => ({ ...d, items }));
  };

  /**
   * Validate form before saving/generating PDF.
   */
  const validateForm = () => {
    if (!data.number) return 'Invoice number is required';
    if (!data.date) return 'Invoice date is required';
    if (!data.seller.name) return 'Seller company name is required';
    if (!data.client.name) return 'Client name is required';
    if (data.items.length === 0) return 'Add at least one item';
    return null;
  };

  /**
   * Save invoice to backend and add to history.
   */
  const handleSave = async () => {
    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/invoices', { invoice: data });
      addInvoice(res.data);
      toast.success('Invoice saved successfully! 📄');
      // Reset form
      generateNumber();
      setData((d) => ({
        ...d,
        date: '',
        dueDate: '',
        client: { name: '', email: '', address: '' },
        items: [],
        notes: ''
      }));
    } catch (err) {
      console.error('Save error:', err);
      const errorMsg = err.response?.data?.error || 'Failed to save invoice';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate and download PDF.
   */
  const handleGenerate = async () => {
    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }

    if (data.template === 'modern' && license.tier !== 'pro') {
      toast.error('Modern template requires Pro license');
      setShowLicense(true);
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Generating PDF...');
    try {
      const res = await api.post('/pdf/generate', {
        invoiceData: data,
        template: data.template
      });
      if (res.data.url) {
        toast.dismiss(toastId);
        toast.success('PDF generated! Opening in new tab...');
        window.open(res.data.url, '_blank');
      }
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.dismiss(toastId);
      const errorMsg = err.response?.data?.error || 'Failed to generate PDF';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle logo file upload (Pro only).
   */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 500KB)
    if (file.size > 500 * 1024) {
      toast.error('Logo must be less than 500KB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      handleSellerChange('logo', reader.result);
      toast.success('Logo uploaded');
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-1 gap-0">
      {/* Form Panel */}
      <div className="w-1/2 bg-gray-50 p-8 space-y-6 overflow-y-auto border-r border-gray-300">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Create Invoice</h2>

          {/* Invoice Number */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Invoice Number *</label>
            <input
              type="text"
              value={data.number}
              onChange={(e) => handleChange('number', e.target.value.toUpperCase())}
              className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              placeholder="INV-2025-0001"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                value={data.date}
                onChange={(e) => handleChange('date', e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
              <input
                type="date"
                value={data.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Seller Section */}
          <fieldset className="border-2 border-gray-300 rounded p-4 mb-6">
            <legend className="text-sm font-bold text-gray-700 px-2">From (Your Company) *</legend>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Company Name"
                value={data.seller.name}
                onChange={(e) => handleSellerChange('name', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={data.seller.email}
                onChange={(e) => handleSellerChange('email', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Address"
                value={data.seller.address}
                onChange={(e) => handleSellerChange('address', e.target.value)}
                rows="2"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={data.seller.phone}
                onChange={(e) => handleSellerChange('phone', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {license.tier === 'pro' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Logo Upload ⭐</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full text-sm"
                  />
                  {data.seller.logo && (
                    <p className="text-xs text-green-600 mt-1">✓ Logo uploaded</p>
                  )}
                </div>
              )}
              {license.tier === 'free' && (
                <p className="text-xs text-gray-500 italic">Logo upload available in Pro tier</p>
              )}
            </div>
          </fieldset>

          {/* Client Section */}
          <fieldset className="border-2 border-gray-300 rounded p-4 mb-6">
            <legend className="text-sm font-bold text-gray-700 px-2">Bill To (Client) *</legend>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Client Name"
                value={data.client.name}
                onChange={(e) => handleClientChange('name', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                placeholder="Client Email"
                value={data.client.email}
                onChange={(e) => handleClientChange('email', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Client Address"
                value={data.client.address}
                onChange={(e) => handleClientChange('address', e.target.value)}
                rows="2"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </fieldset>

          {/* Items Table */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Line Items *</label>
            <ItemsTable
              items={data.items}
              onChange={handleItemsChange}
              onAdd={handleAddItem}
              onRemove={handleRemoveItem}
            />
          </div>

          {/* Currency & Tax */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Currency</label>
              <select
                value={data.currency}
                onChange={(e) => handleChange('currency', e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              >
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
                <option>UZS</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tax %</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={data.tax}
                onChange={(e) => handleChange('tax', e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Notes (Optional)</label>
            <textarea
              value={data.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows="3"
              className="w-full border-2 border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500 resize-none"
              placeholder="Add any additional notes or payment terms..."
            />
          </div>

          {/* Template Selection */}
          <div className="mb-8 p-4 bg-white rounded border-2 border-blue-300">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Template Style</label>
            <select
              value={data.template}
              onChange={(e) => handleChange('template', e.target.value)}
              className="w-full border-2 border-gray-300 rounded px-3 py-2 mb-3 focus:outline-none focus:border-blue-500"
              disabled={license.tier !== 'pro' && data.template === 'modern'}
            >
              <option value="default">📄 Default (Clean & Professional)</option>
              <option value="modern" disabled={license.tier !== 'pro'}>
                ✨ Modern (Blue Design) {license.tier !== 'pro' ? '- Pro Only' : ''}
              </option>
            </select>
            {license.tier === 'free' && (
              <button
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold underline"
                onClick={() => setShowLicense(true)}
              >
                🔓 Unlock Modern Template
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded transition"
            >
              {loading ? '⏳ Generating...' : '📥 Generate PDF'}
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded transition"
            >
              {loading ? '⏳ Saving...' : '💾 Save Invoice'}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Panel */}
      <div className="w-1/2 bg-white p-8 overflow-y-auto border-l border-gray-300">
        <InvoicePreview data={data} />
      </div>

      {/* License Modal */}
      {showLicense && <LicenseModal onClose={() => setShowLicense(false)} />}
    </div>
  );
}

InvoiceForm.propTypes = {};

export default InvoiceForm;
