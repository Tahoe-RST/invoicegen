import React, { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import { AppContext } from '../context/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';

/**
 * Settings page for company default information.
 * Stores company details that appear on all invoices.
 */
function Settings() {
  const { settings, saveSettings } = useContext(AppContext);
  const [local, setLocal] = useState(settings || {});
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setLocal((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!local.name?.trim()) {
      toast.error('Company name is required');
      return;
    }

    setLoading(true);
    try {
      saveSettings(local);
      localStorage.setItem('company_settings', JSON.stringify(local));
      toast.success('Company settings saved! 💾');
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Company Settings</h2>
          <p className="text-gray-600 mb-8">
            These details will appear on all your invoices. Update them anytime.
          </p>

          <div className="bg-white rounded-lg shadow-md p-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
              className="space-y-6"
            >
              {/* Company Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                  Company Name *
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Acme Corporation"
                  value={local.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <p className="text-sm text-gray-500 mt-1">The name of your business</p>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="contact@acme.com"
                  value={local.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <p className="text-sm text-gray-500 mt-1">Where clients can reach you</p>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={local.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <p className="text-sm text-gray-500 mt-1">Your business phone number</p>
              </div>

              {/* Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-semibold text-slate-700 mb-2">
                  Address
                </label>
                <textarea
                  id="address"
                  placeholder="123 Business St, City, State, ZIP"
                  rows="3"
                  value={local.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                />
                <p className="text-sm text-gray-500 mt-1">Your full business address</p>
              </div>

              {/* Website */}
              <div>
                <label htmlFor="website" className="block text-sm font-semibold text-slate-700 mb-2">
                  Website
                </label>
                <input
                  id="website"
                  type="url"
                  placeholder="https://www.acme.com"
                  value={local.website || ''}
                  onChange={(e) => handleChange('website', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <p className="text-sm text-gray-500 mt-1">Your business website (optional)</p>
              </div>

              {/* Tax ID */}
              <div>
                <label htmlFor="taxId" className="block text-sm font-semibold text-slate-700 mb-2">
                  Tax ID / VAT Number
                </label>
                <input
                  id="taxId"
                  type="text"
                  placeholder="TAX-123456789"
                  value={local.taxId || ''}
                  onChange={(e) => handleChange('taxId', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <p className="text-sm text-gray-500 mt-1">For professional invoices (optional)</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Settings'}
                </button>
                <button
                  type="button"
                  onClick={() => setLocal(settings || {})}
                  className="px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg transition"
                >
                  Reset
                </button>
              </div>
            </form>

            {/* Info Box */}
            <div className="mt-8 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Company information is stored in your browser's local storage
                and will appear on all generated invoices.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

Settings.propTypes = {};

export default Settings;
