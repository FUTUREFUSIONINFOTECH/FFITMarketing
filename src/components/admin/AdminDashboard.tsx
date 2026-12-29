import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  CreditCard,
  IndianRupee,
  Package,
  Plus,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate, formatINR } from '../../utils/format';

const MONTHLY_SALES_BASE = [
  { month: 'Jul', sales: 425000, orders: 9 },
  { month: 'Aug', sales: 685000, orders: 14 },
  { month: 'Sep', sales: 1120000, orders: 19 },
  { month: 'Oct', sales: 940000, orders: 17 },
  { month: 'Nov', sales: 1460000, orders: 24 },
];

const PIE_COLORS = ['#0C2C6B', '#1543A8', '#0284C7', '#0D9488', '#059669'];

export const AdminDashboard: React.FC = () => {
  const {
    currentAdmin,
    products,
    categories,
    customers,
    orders,
    enquiries,
    setAdminView,
  } = useStore();

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === 'Active').length;
  const lowStockProducts = products.filter((p) => p.stock <= p.minStockLevel);
  const totalSales = orders
    .filter((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded')
    .reduce((sum, o) => sum + o.finalAmount, 0);
  const pendingPayments = orders
    .filter((o) => o.paymentStatus === 'Pending' && o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.finalAmount, 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Order Placed').length;
  const processingOrders = orders.filter((o) =>
    ['Order Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery'].includes(
      o.orderStatus
    )
  ).length;
  const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const cancelledOrders = orders.filter(
    (o) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Refunded'
  ).length;

  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const followUpEnquiries = enquiries.filter((e) =>
    [
      'Contact Pending',
      'Contacted',
      'Under Verification',
      'Site Inspection Scheduled',
      'Quotation Sent',
      'Negotiation',
    ].includes(e.status)
  ).length;
  const approvedEnquiries = enquiries.filter((e) =>
    ['Feasibility Approved', 'Approved', 'Converted to Project'].includes(e.status)
  ).length;

  const monthlyData = [
    ...MONTHLY_SALES_BASE,
    { month: 'Dec', sales: totalSales, orders: orders.length },
  ];

  const categorySalesMap: Record<string, number> = {};
  orders.forEach((o) => {
    if (o.orderStatus === 'Cancelled') return;
    o.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const cat = categories.find((c) => c.id === prod?.categoryId)?.name || 'Other';
      categorySalesMap[cat] = (categorySalesMap[cat] || 0) + item.subtotal;
    });
  });
  const categoryChartData = Object.entries(categorySalesMap).map(([name, value]) => ({
    name,
    value,
  }));

  const enquiryPipeline = [
    { stage: 'New Enquiries', count: newEnquiries, barClass: 'bg-[#1543a8]' },
    { stage: 'Inspection / Follow-Up', count: followUpEnquiries, barClass: 'bg-[#0284c7]' },
    { stage: 'Approved / Converted', count: approvedEnquiries, barClass: 'bg-[#059669]' },
    {
      stage: 'Closed / Rejected',
      count: enquiries.filter((e) => e.status === 'Rejected' || e.status === 'Closed').length,
      barClass: 'bg-slate-400',
    },
  ];

  const kpiCards = [
    {
      label: 'Total Sales (INR)',
      value: formatINR(totalSales),
      meta: `${orders.length} orders · ${deliveredOrders} delivered`,
      icon: <IndianRupee className="w-4 h-4" />,
      iconBg: 'bg-[#eef4fb] text-[#0c2c6b]',
      accent: 'border-t-[#0c2c6b]',
      action: () => setAdminView('orders'),
    },
    {
      label: 'Pending COD Payments',
      value: formatINR(pendingPayments),
      meta: `${pendingOrders} new · ${processingOrders} in fulfillment`,
      icon: <CreditCard className="w-4 h-4" />,
      iconBg: 'bg-[#eff6ff] text-[#1543a8]',
      accent: 'border-t-[#1543a8]',
      action: () => setAdminView('payments'),
    },
    {
      label: 'EV Station Enquiries',
      value: String(enquiries.length),
      meta: `${newEnquiries} new · ${followUpEnquiries} active · ${approvedEnquiries} approved`,
      icon: <Zap className="w-4 h-4" />,
      iconBg: 'bg-[#f0f9ff] text-[#0284c7]',
      accent: 'border-t-[#0284c7]',
      action: () => setAdminView('enquiries'),
    },
    {
      label: 'Catalogue & Stock',
      value: `${activeProducts} / ${totalProducts}`,
      meta: `${categories.length} categories · ${lowStockProducts.length} low stock`,
      icon: <Package className="w-4 h-4" />,
      iconBg: 'bg-emerald-50 text-[#059669]',
      accent: 'border-t-[#059669]',
      action: () => setAdminView('inventory'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#091a3a] via-[#0c2c6b] to-[#0f5156] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_34px_-18px_rgba(9,26,58,0.5)]">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
            {currentAdmin.role} Command Overview
          </p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Welcome back, {currentAdmin.name}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/80">
            Monitor live EV store orders, COD collections, inventory alerts, and station enquiries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAdminView('products')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Products</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminView('enquiries')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-white text-[#091a3a] hover:bg-slate-100 rounded-xl cursor-pointer shadow-sm"
          >
            <Zap className="w-3.5 h-3.5 text-[#059669]" />
            <span>Review Enquiries ({newEnquiries})</span>
          </button>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className={`group text-left ff-card border-t-[3px] ${kpi.accent} p-5 hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer space-y-3`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`p-2 rounded-lg ${kpi.iconBg}`}>{kpi.icon}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#1543a8] transition-colors" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                {kpi.value}
              </p>
            </div>
            <p className="text-[11px] text-slate-500 truncate pt-2 border-t border-slate-100">
              {kpi.meta}
            </p>
          </button>
        ))}
      </div>

      {/* Compact Operations Metrics Strip */}
      <div className="ff-card p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-xs">
        <div className="sm:pr-4">
          <span className="text-slate-500 font-medium block mb-1">Registered Customers</span>
          <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
            {customers.length}
          </span>
        </div>
        <div className="pt-3 sm:pt-0 sm:px-4">
          <span className="text-slate-500 font-medium block mb-1">Pending Orders</span>
          <span className="text-xl font-bold font-mono tabular-nums text-amber-700">
            {pendingOrders}
          </span>
        </div>
        <div className="pt-3 sm:pt-0 sm:px-4">
          <span className="text-slate-500 font-medium block mb-1">Processing / Shipped</span>
          <span className="text-xl font-bold font-mono tabular-nums text-[#1543a8]">
            {processingOrders}
          </span>
        </div>
        <div className="pt-3 sm:pt-0 sm:px-4">
          <span className="text-slate-500 font-medium block mb-1">Cancelled / Refunded</span>
          <span className="text-xl font-bold font-mono tabular-nums text-rose-600">
            {cancelledOrders}
          </span>
        </div>
        <div className="pt-3 sm:pt-0 sm:pl-4">
          <span className="text-slate-500 font-medium block mb-1">Low Stock SKUs</span>
          <span className="text-xl font-bold font-mono tabular-nums text-amber-700">
            {lowStockProducts.length}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ff-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Monthly Revenue Trend (INR)</h2>
              <p className="text-xs text-slate-500">H2 2026 live sales including current orders</p>
            </div>
            <span className="text-[11px] font-mono font-medium text-[#0c2c6b] bg-[#eef4fb] px-2.5 py-1 rounded-md">
              FY 2026–27
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="ffBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1543A8" stopOpacity={1} />
                    <stop offset="100%" stopColor="#0C2C6B" stopOpacity={0.92} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatINR(Number(value ?? 0)), 'Revenue']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                    boxShadow: '0 10px 24px -10px rgba(15,23,42,0.18)',
                  }}
                />
                <Bar dataKey="sales" fill="url(#ffBarGrad)" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 ff-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Category-Wise Sales Mix</h2>
            <p className="text-xs text-slate-500">Share of confirmed order value by category</p>
          </div>
          <div className="relative h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                >
                  {categoryChartData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINR(Number(value ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active SKUs
              </span>
              <span className="text-xl font-bold font-mono tabular-nums text-[#0c2c6b]">
                {activeProducts}
              </span>
            </div>
          </div>
          <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
            {categoryChartData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 shrink-0">
                  {formatINR(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ff-card overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Customer Orders</h2>
            <button
              type="button"
              onClick={() => setAdminView('orders')}
              className="text-xs font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
            >
              Manage All Orders →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="ff-table-head text-left">
                  <th className="py-2.5 px-4 font-semibold">Order ID</th>
                  <th className="py-2.5 px-4 font-semibold">Customer</th>
                  <th className="py-2.5 px-4 font-semibold">Payment</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-[#0c2c6b]">{o.id}</td>
                    <td className="py-3 px-4 text-slate-700">
                      <p className="font-semibold text-slate-900">{o.customerName}</p>
                      <p className="text-slate-400 font-mono text-[11px]">{formatDate(o.orderDate)}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="block">{o.paymentMethod}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          o.paymentStatus === 'Paid' ? 'text-[#059669]' : 'text-amber-700'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">{o.orderStatus}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {formatINR(o.finalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="ff-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">EV Station Enquiry Funnel</h2>
              <button
                type="button"
                onClick={() => setAdminView('enquiries')}
                className="text-xs font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
              >
                Open CRM →
              </button>
            </div>
            <div className="space-y-3 text-xs">
              {enquiryPipeline.map((row) => {
                const pct = enquiries.length ? Math.round((row.count / enquiries.length) * 100) : 0;
                return (
                  <div key={row.stage} className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-600 font-medium">{row.stage}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {row.count} <span className="text-slate-400 font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${row.barClass} rounded-full transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ff-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Low Stock Alerts ({lowStockProducts.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => setAdminView('inventory')}
                className="text-xs font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
              >
                Restock →
              </button>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500">All SKUs are above minimum stock levels.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="font-mono text-slate-400 text-[11px]">{p.sku}</p>
                    </div>
                    <span className="font-mono tabular-nums font-semibold text-amber-700 shrink-0 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                      {p.stock} / {p.minStockLevel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
