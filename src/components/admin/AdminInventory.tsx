import React, { useState } from 'react';
import { ArrowDownToLine, Sliders, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate } from '../../utils/format';

export const AdminInventory: React.FC = () => {
  const { products, inventoryTxns, recordStockMovement } = useStore();
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    productId: products[0]?.id || '',
    type: 'Purchase In' as 'Purchase In' | 'Adjustment' | 'Damaged',
    quantity: 10,
    reference: 'PO-2026-120',
    supplier: 'VoltCore Power Systems Pvt. Ltd.',
    notes: '',
  });

  const rows = onlyLowStock
    ? products.filter((p) => p.stock <= p.minStockLevel)
    : products;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId || form.quantity === 0) return;
    const signedQty =
      form.type === 'Purchase In'
        ? Math.abs(form.quantity)
        : form.type === 'Damaged'
        ? -Math.abs(form.quantity)
        : form.quantity;
    recordStockMovement({
      productId: form.productId,
      type: form.type,
      quantityChange: signedQty,
      reference: form.reference,
      supplier: form.type === 'Purchase In' ? form.supplier : undefined,
      notes: form.notes || `${form.type} recorded via Inventory Console.`,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Inventory &amp; Stock Ledger</h2>
          <p className="text-xs text-slate-500">
            Track opening stock, purchase entries, reserved stock, damaged units, and automated order deductions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyLowStock((v) => !v)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              onlyLowStock
                ? 'bg-amber-50 border-amber-400 text-amber-900'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Low Stock Only ({products.filter((p) => p.stock <= p.minStockLevel).length})
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            <span>Purchase / Adjust Stock</span>
          </button>
        </div>
      </div>

      {/* Compact Executive Stock KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="ff-card border-t-2 border-t-[#0c2c6b] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Tracked SKUs</p>
          <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">{products.length}</p>
        </div>
        <div className="ff-card border-t-2 border-t-[#059669] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Available Units</p>
          <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {products.reduce((sum, p) => sum + p.stock, 0)}
          </p>
        </div>
        <div className="ff-card border-t-2 border-t-[#0284c7] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Reserved Units</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#0c2c6b] mt-1">
            {products.reduce((sum, p) => sum + p.reservedStock, 0)}
          </p>
        </div>
        <div className="ff-card border-t-2 border-t-amber-500 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Low Stock Alerts</p>
          <p className="text-xl font-bold font-mono tabular-nums text-amber-700 mt-1">
            {products.filter((p) => p.stock <= p.minStockLevel).length}
          </p>
        </div>
      </div>

      {/* Stock Overview Table */}
      <div className="ff-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="ff-table-head text-left">
              <th className="py-3 px-4 font-semibold">SKU / Product</th>
              <th className="py-3 px-4 font-semibold">Supplier</th>
              <th className="py-3 px-4 font-semibold text-right">Opening</th>
              <th className="py-3 px-4 font-semibold text-right">Reserved</th>
              <th className="py-3 px-4 font-semibold text-right">Damaged</th>
              <th className="py-3 px-4 font-semibold text-right">Min Level</th>
              <th className="py-3 px-4 font-semibold text-right">Available</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((p) => {
              const isLow = p.stock <= p.minStockLevel;
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="font-mono text-slate-500">{p.sku}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{p.supplierName}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                    {p.openingStock}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                    {p.reservedStock}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                    {p.damagedStock}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                    {p.minStockLevel}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <span
                      className={`font-bold ${
                        p.stock === 0
                          ? 'text-rose-700'
                          : isLow
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setForm({
                          ...form,
                          productId: p.id,
                          supplier: p.supplierName,
                          type: 'Purchase In',
                          quantity: 10,
                        });
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-[#1543a8] hover:text-[#0c2c6b] font-semibold cursor-pointer"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>Adjust</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Inventory Transaction History */}
      <div className="ff-card overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">
            Inventory Movement History ({inventoryTxns.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="ff-table-head text-left">
                <th className="py-2.5 px-4 font-semibold">Date / Ref</th>
                <th className="py-2.5 px-4 font-semibold">SKU / Product</th>
                <th className="py-2.5 px-4 font-semibold">Movement</th>
                <th className="py-2.5 px-4 font-semibold text-right">Change</th>
                <th className="py-2.5 px-4 font-semibold text-right">Balance</th>
                <th className="py-2.5 px-4 font-semibold">Staff / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {inventoryTxns.slice(0, 15).map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 px-4 font-mono">
                    <p className="text-slate-900">{formatDate(t.date)}</p>
                    <p className="text-slate-500">{t.reference}</p>
                  </td>
                  <td className="py-2.5 px-4">
                    <p className="font-medium text-slate-900">{t.productName}</p>
                    <p className="font-mono text-slate-500">{t.sku}</p>
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-700">{t.type}</td>
                  <td
                    className={`py-2.5 px-4 text-right font-mono tabular-nums font-bold ${
                      t.quantityChange >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {t.quantityChange > 0 ? `+${t.quantityChange}` : t.quantityChange}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {t.balanceAfter}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">
                    <p className="font-medium text-slate-800">{t.staff}</p>
                    <p className="text-slate-500">{t.notes}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Purchase Entry / Stock Adjustment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Record Inventory Transaction</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Product</label>
                <select
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name} (Stock: {p.stock})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Transaction Type</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as 'Purchase In' | 'Adjustment' | 'Damaged',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Purchase In">Purchase In (+)</option>
                    <option value="Adjustment">Stock Adjustment (+/-)</option>
                    <option value="Damaged">Damaged Write-Off (-)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Quantity</label>
                  <input
                    type="number"
                    required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Reference / PO Number</label>
                <input
                  type="text"
                  value={form.reference}
                  onChange={(e) => setForm({ ...form, reference: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              {form.type === 'Purchase In' && (
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Supplier</label>
                  <input
                    type="text"
                    value={form.supplier}
                    onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              )}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Remarks</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Warehouse verification or adjustment reason..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Post Stock Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
