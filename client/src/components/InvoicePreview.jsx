import React from 'react';
import PropTypes from 'prop-types';

/**
 * Live preview panel showing invoice in real-time as user types.
 */
function InvoicePreview({ data }) {
  if (!data) return null;

  const subtotal = data.items.reduce(
    (sum, it) => sum + parseFloat(it.lineTotal || 0),
    0
  );
  const taxAmount = (subtotal * (parseFloat(data.tax) || 0)) / 100;
  const grandTotal = subtotal + taxAmount;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-auto h-full p-8">
      {/* Header */}
      <div className="border-b-2 border-blue-600 pb-6 mb-6">
        <h1 className="text-4xl font-bold text-slate-900">INVOICE</h1>
        <p className="text-gray-600 mt-1">#{data.number || 'N/A'}</p>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <p className="text-sm text-gray-600">Invoice Date</p>
          <p className="font-semibold">{data.date || 'N/A'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Due Date</p>
          <p className="font-semibold">{data.dueDate || 'N/A'}</p>
        </div>
      </div>

      {/* From / To */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-sm font-bold text-gray-600 uppercase mb-2">From</h3>
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{data.seller.name || '—'}</p>
            <p>{data.seller.email || '—'}</p>
            <p className="whitespace-pre-line">{data.seller.address || '—'}</p>
            <p>{data.seller.phone || '—'}</p>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-600 uppercase mb-2">Bill To</h3>
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{data.client.name || '—'}</p>
            <p>{data.client.email || '—'}</p>
            <p className="whitespace-pre-line">{data.client.address || '—'}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-8">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 border-b-2 border-slate-300">
            <tr>
              <th className="text-left py-3 px-4 font-semibold">Description</th>
              <th className="text-right py-3 px-4 font-semibold w-20">Qty</th>
              <th className="text-right py-3 px-4 font-semibold w-24">Unit Price</th>
              <th className="text-right py-3 px-4 font-semibold w-28">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items && data.items.length > 0 ? (
              data.items.map((item, idx) => (
                <tr key={`preview-${idx}`} className="border-b border-gray-200">
                  <td className="py-3 px-4">{item.description || '—'}</td>
                  <td className="text-right py-3 px-4">{item.quantity || 0}</td>
                  <td className="text-right py-3 px-4">{parseFloat(item.unitPrice || 0).toFixed(2)}</td>
                  <td className="text-right py-3 px-4 font-semibold">
                    {parseFloat(item.lineTotal || 0).toFixed(2)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="py-6 px-4 text-center text-gray-500">
                  No items added yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-60">
          <div className="flex justify-between py-2 border-t border-gray-300">
            <span className="text-gray-700">Subtotal:</span>
            <span className="font-semibold">{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-2 border-b-2 border-gray-300">
            <span className="text-gray-700">Tax ({data.tax || 0}%):</span>
            <span className="font-semibold">{taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-3 bg-blue-600 text-white px-4 rounded">
            <span className="font-bold">TOTAL:</span>
            <span className="font-bold text-lg">{data.currency || 'USD'} {grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <div className="mt-8 p-4 bg-gray-50 rounded border border-gray-200">
          <h4 className="text-sm font-bold text-gray-700 mb-2">Notes</h4>
          <p className="text-sm text-gray-700 whitespace-pre-line">{data.notes}</p>
        </div>
      )}

      {/* Template Badge */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        Template: <span className="font-semibold">{data.template || 'default'}</span>
      </div>
    </div>
  );
}

InvoicePreview.propTypes = {
  data: PropTypes.shape({
    number: PropTypes.string,
    date: PropTypes.string,
    dueDate: PropTypes.string,
    currency: PropTypes.string,
    tax: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    notes: PropTypes.string,
    template: PropTypes.string,
    seller: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string,
      address: PropTypes.string,
      phone: PropTypes.string
    }),
    client: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string,
      address: PropTypes.string
    }),
    items: PropTypes.arrayOf(PropTypes.shape({
      description: PropTypes.string,
      quantity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      unitPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      lineTotal: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    }))
  })
};

export default InvoicePreview;
