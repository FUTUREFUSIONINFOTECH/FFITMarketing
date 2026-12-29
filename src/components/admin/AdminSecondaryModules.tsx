import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { downloadCSV, formatDate, formatINR } from '../../utils/format';

export const AdminSecondaryModules: React.FC<{ mode: 'customers' | 'reports' | 'cms' }> = ({
  mode,
}) => {
  const {
    customers,
    orders,
    products,
    enquiries,
    productEnquiries,
    auditLogs,
    cms,
    updateCmsContent,
    notify,
  } = useStore();

  const [cmsDraft, setCmsDraft] = useState(cms);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  React.useEffect(() => {
    setCmsDraft(cms);
  }, [cms]);

  if (mode === 'customers') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Customer Directory ({customers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Registered buyer accounts, order count, lifetime INR spend, and inbound product/support messages.
          </p>
        </div>

        <div className="ff-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="ff-table-head text-left">
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold">Primary City</th>
                <th className="py-3 px-4 font-semibold">Joined</th>
                <th className="py-3 px-4 font-semibold text-right">Orders</th>
                <th className="py-3 px-4 font-semibold text-right">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {customers.map((c) => {
                const cOrders = orders.filter(
                  (o) => o.customerId === c.id && o.orderStatus !== 'Cancelled'
                );
                const spend = cOrders.reduce((s, o) => s + o.finalAmount, 0);
                const addr = c.addresses[0];
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{c.fullName}</td>
                    <td className="py-3 px-4 text-slate-600">
                      <p>{c.email}</p>
                      <p className="font-mono">+91 {c.mobile}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {addr ? `${addr.city}, ${addr.state}` : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {formatDate(c.joinedDate)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {cOrders.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(spend)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ff-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Product &amp; Customer Support Enquiries ({productEnquiries.length})
          </h3>
          {productEnquiries.length === 0 ? (
            <p className="text-xs text-slate-500">
              Messages submitted via Product Detail pages or Contact Us will appear here immediately.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 text-xs">
              {productEnquiries.map((pe) => (
                <div key={pe.id} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {pe.name} · {pe.type}
                      {pe.productName ? ` (${pe.productName})` : ''}
                    </p>
                    <p className="text-slate-600 mt-0.5">{pe.message}</p>
                  </div>
                  <div className="font-mono text-slate-500 shrink-0 sm:text-right">
                    <p>{pe.mobile}</p>
                    <p>{formatDate(pe.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'reports') {
    const reports = [
      {
        title: 'Sales & Order Ledger Report',
        desc: 'Complete order IDs, customer details, GST amounts, payment methods, and statuses.',
        exportFn: () =>
          downloadCSV(
            'ffm-sales-orders-report.csv',
            ['Order ID', 'Date', 'Customer', 'Payment', 'Payment Status', 'Order Status', 'GST (INR)', 'Final Amount (INR)'],
            orders.map((o) => [
              o.id,
              o.orderDate,
              o.customerName,
              o.paymentMethod,
              o.paymentStatus,
              o.orderStatus,
              o.taxAmount,
              o.finalAmount,
            ])
          ),
      },
      {
        title: 'Inventory & Low Stock Report',
        desc: 'SKU stock balances, opening stock, reserved units, minimum thresholds, and suppliers.',
        exportFn: () =>
          downloadCSV(
            'ffm-inventory-report.csv',
            ['SKU', 'Product', 'Brand', 'MRP', 'Selling Price', 'Available Stock', 'Min Level', 'Status'],
            products.map((p) => [
              p.sku,
              p.name,
              p.brand,
              p.mrp,
              p.sellingPrice,
              p.stock,
              p.minStockLevel,
              p.status,
            ])
          ),
      },
      {
        title: 'EV Station Enquiries & Conversion Report',
        desc: 'All property leads, land areas, charger capacities, staff assignments, and quotations.',
        exportFn: () =>
          downloadCSV(
            'ffm-ev-enquiries-report.csv',
            ['Enquiry ID', 'Date', 'Applicant', 'Property', 'City', 'State', 'Units', 'Capacity', 'Status', 'Estimated Cost'],
            enquiries.map((e) => [
              e.id,
              e.submittedDate,
              e.fullName,
              e.propertyType,
              e.city,
              e.state,
              e.unitsRequired,
              e.preferredCapacity,
              e.status,
              e.estimatedCost || '',
            ])
          ),
      },
    ];

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Reports, Exports &amp; Admin Audit Logs</h2>
          <p className="text-xs text-slate-500">
            Download real-time business CSV exports and monitor role-based admin operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reports.map((rep) => (
            <div
              key={rep.title}
              className="ff-card border-t-2 border-t-[#0c2c6b] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{rep.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rep.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  rep.exportFn();
                  notify(`Downloaded ${rep.title}.`, 'info');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
            </div>
          ))}
        </div>

        {/* Audit Logs */}
        <div className="ff-card overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Admin Activity Audit Log</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="ff-table-head text-left">
                  <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-2.5 px-4 font-semibold">Staff &amp; Role</th>
                  <th className="py-2.5 px-4 font-semibold">Module</th>
                  <th className="py-2.5 px-4 font-semibold">Action</th>
                  <th className="py-2.5 px-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="font-semibold text-slate-900">{log.staff}</span>{' '}
                      <span className="text-slate-500">· {log.role}</span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{log.module}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{log.action}</td>
                    <td className="py-2.5 px-4 text-slate-600">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // CMS Mode
  const handleAddFaq = () => {
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    setCmsDraft({
      ...cmsDraft,
      faqs: [
        ...cmsDraft.faqs,
        { id: `faq-${Date.now().toString().slice(-4)}`, question: newFaqQ.trim(), answer: newFaqA.trim() },
      ],
    });
    setNewFaqQ('');
    setNewFaqA('');
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateCmsContent(cmsDraft);
      }}
      className="space-y-6 max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Website Content Management (CMS)</h2>
          <p className="text-xs text-slate-500">
            Update Customer Website homepage banners, contact details, and FAQs without touching source code.
          </p>
        </div>
        <button
          type="submit"
          className="px-5 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
        >
          Publish Changes Live
        </button>
      </div>

      <div className="ff-card p-6 space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
          Homepage Hero &amp; Promotional Banner
        </h3>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Hero Headline</label>
          <input
            type="text"
            value={cmsDraft.heroTitle}
            onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitle: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Hero Subtitle</label>
          <textarea
            rows={2}
            value={cmsDraft.heroSubtitle}
            onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubtitle: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">Promotional Announcement Line</label>
            <input
              type="text"
              value={cmsDraft.promoBanner}
              onChange={(e) => setCmsDraft({ ...cmsDraft, promoBanner: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 font-medium text-slate-700 pb-2">
            <input
              type="checkbox"
              checked={cmsDraft.showPromoBanner}
              onChange={(e) => setCmsDraft({ ...cmsDraft, showPromoBanner: e.target.checked })}
              className="accent-[#1543a8]"
            />
            <span>Show Promo Strip</span>
          </label>
        </div>
      </div>

      <div className="ff-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <h3 className="sm:col-span-2 text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
          Company Contact &amp; Tax Information
        </h3>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Support Phone</label>
          <input
            type="text"
            value={cmsDraft.contactPhone}
            onChange={(e) => setCmsDraft({ ...cmsDraft, contactPhone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
          />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Support Email</label>
          <input
            type="email"
            value={cmsDraft.contactEmail}
            onChange={(e) => setCmsDraft({ ...cmsDraft, contactEmail: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="font-semibold text-slate-700 block mb-1">Corporate Office Address</label>
          <input
            type="text"
            value={cmsDraft.officeAddress}
            onChange={(e) => setCmsDraft({ ...cmsDraft, officeAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="ff-card p-6 space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
          Storefront FAQs ({cmsDraft.faqs.length})
        </h3>
        <div className="space-y-2.5">
          {cmsDraft.faqs.map((faq) => (
            <div
              key={faq.id}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-slate-900">{faq.question}</p>
                <p className="text-slate-600 mt-0.5">{faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCmsDraft({
                    ...cmsDraft,
                    faqs: cmsDraft.faqs.filter((f) => f.id !== faq.id),
                  })
                }
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={newFaqQ}
            onChange={(e) => setNewFaqQ(e.target.value)}
            placeholder="New FAQ Question"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            value={newFaqA}
            onChange={(e) => setNewFaqA(e.target.value)}
            placeholder="Answer..."
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <div>
            <button
              type="button"
              onClick={handleAddFaq}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add FAQ Item
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
