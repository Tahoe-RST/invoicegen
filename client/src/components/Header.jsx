import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

/**
 * Top navigation bar component.
 */
function Header() {
  return (
    <header className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-blue-400">Invoice</span>Gen
          </h1>
          <nav className="flex space-x-1">
            <Link 
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition" 
              to="/"
            >
              Home
            </Link>
            <Link 
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition" 
              to="/history"
            >
              History
            </Link>
            <Link 
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition" 
              to="/settings"
            >
              Settings
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {};

export default Header;
