import React, { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import api from '../utils/api';
import { AppContext } from '../context/AppContext';

/**
 * Modal dialog for entering and activating license keys.
 */
function LicenseModal({ onClose }) {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const { setLicense } = useContext(AppContext);

  const handleActivate = async () => {
    if (!key.trim()) {
      toast.error('Please enter a license key');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/license/validate', { key: key.trim() });
      if (res.data.valid) {
        setLicense({ valid: true, tier: res.data.tier });
        toast.success('License activated successfully! 🎉');
        setKey('');
        setTimeout(() => onClose(), 1500);
      } else {
        toast.error('Invalid license key. Please check and try again.');
      }
    } catch (err) {
      console.error('License validation error:', err);
      toast.error(err.response?.data?.error || 'Failed to validate license');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-2xl max-w-sm w-full mx-4">
        <h2 className="text-2xl font-bold mb-2">Activate Pro License</h2>
        <p className="text-gray-600 text-sm mb-6">
          Enter your license key to unlock Pro features
        </p>
        
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleActivate()}
          className="w-full border-2 border-gray-300 rounded px-4 py-3 mb-4 focus:outline-none focus:border-blue-500 placeholder-gray-400"
          placeholder="INVPRO-XXXXXXXX-XXXXXXXX"
          disabled={loading}
          autoFocus
        />
        
        <p className="text-xs text-gray-500 mb-6">
          Don't have a key? <a href="https://gumroad.com/placeholder" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Buy Pro</a>
        </p>

        <div className="flex justify-end space-x-3">
          <button 
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition disabled:opacity-50"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleActivate}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Activate'}
          </button>
        </div>
      </div>
    </div>
  );
}

LicenseModal.propTypes = {
  onClose: PropTypes.func.isRequired
};

export default LicenseModal;
