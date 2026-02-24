import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AppContext = createContext();

/**
 * Provides global app state and actions.
 */
export const AppProvider = ({ children }) => {
  const [invoices, setInvoices] = useState([]);
  const [license, setLicense] = useState({ valid: false, tier: 'free' });
  const [settings, setSettings] = useState({});

  // load invoices, settings, and license on mount
  useEffect(() => {
    fetchInvoices();
    const saved = localStorage.getItem('companySettings');
    if (saved) setSettings(JSON.parse(saved));
    fetchLicense();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) {
      console.error('Failed to fetch invoices', err);
    }
  };

  const fetchLicense = async () => {
    try {
      const res = await api.get('/license');
      if (res.data) {
        setLicense({ valid: true, tier: res.data.tier || 'free' });
      }
    } catch (err) {
      console.error('Failed to fetch license', err);
    }
  };

  const addInvoice = (invoice) => {
    setInvoices((prev) => [...prev, invoice]);
  };

  const removeInvoice = (id) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('companySettings', JSON.stringify(newSettings));
  };

  const value = {
    invoices,
    addInvoice,
    removeInvoice,
    fetchInvoices,
    license,
    setLicense,
    settings,
    saveSettings
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
