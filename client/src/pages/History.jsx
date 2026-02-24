import React, { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import { AppContext } from '../context/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import LicenseModal from '../components/LicenseModal';
import api from '../utils/api';

/**
 * Invoice history page with list of saved invoices.
 */
function History() {
  const { invoices, removeInvoice, license } = useContext(AppContext);
  const [showLicense, setShowLicense] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure? This cannot be undone.')) return;

    setLoading(true);
    try {
      await api.delete(`/invoices/${id}`);
      removeInvoice(id);
      toast.success('Invoice deleted');
    } catch (err) {
      console.error('Delete error:', err);
      toast.error(err.response?.data?.error || 'Failed to delete invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (inv) => {
    if (inv.url) {
      window.open(inv.url, '_blank');
    } else {
      toast.error('PDF not available for this invoice');
    }
  };

  const freeLimit = license.tier === 'free' ? 5 : Infinity;
  const isFreeAndAtLimit = license.tier === 'free' && invoices.length >= freeLimit;

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Invoice History</h2>

          {isFreeAndAtLimit && (
            <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
              <p className="text-yellow-800 font-semibold">
                📊 Free tier limit: {freeLimit} invoices
              </p>
              <p className="text-yellow-700 text-sm mt-2">
                You've reached the maximum invoices for the free tier.
              </p>
              <button
                className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition"
                onClick={() => setShowLicense(true)}
              >
                Upgrade to Pro for Unlimited
              </button>
            </div>
          )}

          {invoices.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-600 text-lg">No invoices yet</p>
              <p className="text-gray-500">Create your first invoice to see it here</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg shadow">
              <table className="w-full bg-white">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Invoice #</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Client</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Date</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold">Amount</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Status</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, idx) => (
                    <tr
                      key={`inv-${inv.id}`}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-blue-600">
                        {inv.number || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {inv.client?.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{inv.date || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-right">
                        {inv.currency || 'USD'} {parseFloat(inv.amount || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-center">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          {inv.status === 'saved' ? '✓ Saved' : inv.status || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-center space-x-2">
                        {inv.url && (
                          <button
                            onClick={() => handleDownload(inv)}
                            disabled={loading}
                            className="text-blue-600 hover:text-blue-800 font-semibold disabled:opacity-50"
                          >
                            📥 Download
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inv.id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-800 font-semibold disabled:opacity-50"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-8 text-center text-sm text-gray-600">
            Total invoices: <span className="font-bold">{invoices.length}</span>
            {license.tier === 'pro' && (
              <span className="ml-4">⭐ Pro account</span>
            )}
          </div>
        </div>
      </main>
      <Footer />

      {showLicense && <LicenseModal onClose={() => setShowLicense(false)} />}
    </div>
  );
}

History.propTypes = {};

export default History;
