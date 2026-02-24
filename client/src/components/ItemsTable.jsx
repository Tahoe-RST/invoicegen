import React from 'react';
import PropTypes from 'prop-types';

/**
 * Editable table for line items with validation.
 */
function ItemsTable({ items, onChange, onAdd, onRemove }) {
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'unitPrice') {
      const qty = parseFloat(updated[index].quantity) || 0;
      const up = parseFloat(updated[index].unitPrice) || 0;
      updated[index].lineTotal = (qty * up).toFixed(2);
    }
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-gray-300">
        <table className="w-full">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">Description</th>
              <th className="px-4 py-3 text-right text-sm font-semibold w-20">Qty</th>
              <th className="px-4 py-3 text-right text-sm font-semibold w-24">Unit Price</th>
              <th className="px-4 py-3 text-right text-sm font-semibold w-24">Total</th>
              <th className="px-4 py-3 text-center text-sm font-semibold w-16">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={`item-${idx}`} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 border-t border-gray-200">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Consulting Services"
                  />
                </td>
                <td className="px-4 py-3 border-t border-gray-200">
                  <input
                    type="number"
                    value={item.quantity}
                    min="0"
                    step="0.01"
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 border-t border-gray-200">
                  <input
                    type="number"
                    value={item.unitPrice}
                    min="0"
                    step="0.01"
                    onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 border-t border-gray-200 text-right font-semibold">
                  {parseFloat(item.lineTotal || 0).toFixed(2)}
                </td>
                <td className="px-4 py-3 border-t border-gray-200 text-center">
                  <button
                    onClick={() => onRemove(idx)}
                    className="text-red-600 hover:text-red-800 font-semibold transition"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                  No items yet. Click "Add Item" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <button
        onClick={onAdd}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded transition"
      >
        + Add Item
      </button>
    </div>
  );
}

ItemsTable.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    description: PropTypes.string,
    quantity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    unitPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    lineTotal: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  })).isRequired,
  onChange: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired
};

export default ItemsTable;
