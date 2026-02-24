import React from 'react';
import PropTypes from 'prop-types';

/**
 * Site footer with buy link.
 */
function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-sm mb-2">Ready to unlock Pro features?</p>
        <a
          href="https://gumroad.com/placeholder"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded font-semibold transition"
        >
          Buy Pro License
        </a>
      </div>
    </footer>
  );
}

Footer.propTypes = {};

export default Footer;
