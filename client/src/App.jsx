import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import History from './pages/History';
import Settings from './pages/Settings';
import { AppProvider } from './context/AppContext';

/**
 * Root application component with routing and global context.
 */
function App() {
  return (
    <AppProvider>
      <div className="flex flex-col h-screen bg-gray-100">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster position="bottom-right" />
      </div>
    </AppProvider>
  );
}

/**
 * 404 Not Found fallback page.
 */
function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-gray-600 mb-8">Page not found</p>
        <a href="/" className="text-blue-600 hover:underline">
          Go back to home
        </a>
      </div>
    </div>
  );
}

export default App;
