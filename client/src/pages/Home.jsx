import React from 'react';
import PropTypes from 'prop-types';
import Header from '../components/Header';
import Footer from '../components/Footer';
import InvoiceForm from '../components/InvoiceForm';

/**
 * Home page with invoice creation form.
 */
function Home() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-hidden">
        <InvoiceForm />
      </main>
      <Footer />
    </div>
  );
}

Home.propTypes = {};

export default Home;
