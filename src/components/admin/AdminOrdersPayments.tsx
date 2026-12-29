import React, { useState } from 'react';
import { CheckCircle2, Lock, Printer, Search, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_ORDER_STATUSES } from '../../data/seedData';
import { Order, OrderStatus } from '../../types';
import { formatDate, formatINR } from '../../utils/format';

export const AdminOrdersPayments: React.FC<{ mode: 'orders' | 'payments' }> = ({ mode }) => {
  const { orders, updateOrderStatus, markCodPaymentCollected, processOrderRefund } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [nextStatus, setNextStatus] = useState<OrderStatus>('Order Confirmed');
  const [courier, setCourier] = useState('BlueDart Surface Heavy');
  const [awb, setAwb] = useState('');
  const [eta, setEta] = useState('');
  const [note, setNote] = useState('');

  const openOrder = (order: Order) => {
    setSelectedOrder(order);
    setNextStatus(order.orderStatus);
    setCourier(order.courierPartner || 'BlueDart Surface Heavy');
    setAwb(order.trackingNumber || `BD${Date.now().toString().slice(-8)}IN`);
    setEta(order.expectedDeliveryDate || '2027-01-05');
    setNote('');
  };

  const liveSelected = selectedOrder
    ? orders.find((o) => o.id === selectedOrder.id) || null
    : null;

  if (mode === 'payments') {
    const paidSum = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((s, o) => s + o.finalAmount, 0);
    const codPendingSum = orders
      .filter((o) => o.paymentMethod === 'Cash on Delivery' && o.paymentStatus === 'Pending')
      .reduce((s, o) => s + o.finalAmount, 0);
    const refundedSum = orders
      .filter((o) => o.paymentStatus === 'Refunded')
      .reduce((s, o) => s + o.finalAmount, 0);

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Payment Reconciliation &amp; Gateway Audit</h2>
          <p className="text-xs text-slate-500">
            Razorpay-verified transactions are locked against arbitrary manual edits. Collect COD payments upon delivery confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ff-card border-t-[3px] border-t-[#059669] p-5">
            <span className="text-xs font-medium text-slate-500">Verified Paid Volume</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
              {formatINR(paidSum)}
            </p>
          </div>
          <div className="ff-card border-t-[3px] border-t-amber-500 p-5">
            <span className="text-xs font-medium text-slate-500">COD Pending Collection</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1">
              {formatINR(codPendingSum)}
            </p>
          </div>
          <div className="ff-card border-t-[3px] border-t-[#0c2c6b] p-5">
            <span className="text-xs font-medium text-slate-500">Refunded Total</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {formatINR(refundedSum)}
            </p>
          </div>
        </div>

        <div className="ff-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="ff-table-head text-left">
                <th className="py-3 px-4 font-semibold">Order ID / Date</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Method &amp; Gateway</th>
                <th className="py-3 px-4 font-semibold">Transaction Ref</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono">
                    <p className="font-semibold text-slate-900">{o.id}</p>
                    <p className="text-slate-500">{formatDate(o.orderDate)}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-800">{o.customerName}</td>
                  <td className="py-3 px-4 text-slate-700">
                    {o.paymentMethod} · <span className="font-mono">{o.paymentGateway}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">{o.transactionId}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        o.paymentStatus === 'Paid'
                          ? 'text-emerald-700'
                          : o.paymentStatus === 'Refunded'
                          ? 'text-slate-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {formatINR(o.finalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {o.paymentMethod === 'Cash on Delivery' &&
                    o.paymentStatus === 'Pending' &&
                    o.orderStatus !== 'Cancelled' ? (
                      <button
                        type="button"
                        onClick={() => markCodPaymentCollected(o.id)}
                        className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                      >
                        Mark COD Collected
                      </button>
                    ) : o.paymentStatus === 'Paid' &&
                      (o.orderStatus === 'Return Requested' || o.orderStatus === 'Cancelled') ? (
                      <button
                        type="button"
                        onClick={() => processOrderRefund(o.id)}
                        className="text-[#1543a8] hover:text-[#0c2c6b] font-semibold cursor-pointer"
                      >
                        Issue Refund
                      </button>
                    ) : o.gatewayVerified ? (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="w-3 h-3" />
                        Gateway Locked
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Orders & Delivery Management Mode
  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.orderStatus !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${o.id} ${o.customerName} ${o.customerMobile} ${o.trackingNumber || ''}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Order &amp; Delivery Management</h2>
        <p className="text-xs text-slate-500">
          Verify orders, pack shipments, assign couriers with AWB numbers, and push live tracking updates to customers.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, Customer, Mobile, AWB..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Order Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="ff-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="ff-table-head text-left">
              <th className="py-3 px-4 font-semibold">Order ID / Date</th>
              <th className="py-3 px-4 font-semibold">Customer &amp; City</th>
              <th className="py-3 px-4 font-semibold">Items</th>
              <th className="py-3 px-4 font-semibold">Payment</th>
              <th className="py-3 px-4 font-semibold">Courier / Tracking</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Amount</th>
              <th className="py-3 px-4 font-semibold text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono">
                  <p className="font-semibold text-slate-900">{o.id}</p>
                  <p className="text-slate-500">{formatDate(o.orderDate)}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900">{o.customerName}</p>
                  <p className="text-slate-500">
                    {o.deliveryAddress.city}, {o.deliveryAddress.state} · {o.customerMobile}
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-700 max-w-[200px] truncate">
                  {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                </td>
                <td className="py-3 px-4">
                  <p className="text-slate-800">{o.paymentMethod}</p>
                  <p
                    className={
                      o.paymentStatus === 'Paid'
                        ? 'text-emerald-700 font-medium'
                        : 'text-amber-700 font-medium'
                    }
                  >
                    {o.paymentStatus}
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {o.courierPartner ? (
                    <>
                      <p className="font-medium text-slate-800">{o.courierPartner}</p>
                      <p className="font-mono text-slate-500">{o.trackingNumber}</p>
                    </>
                  ) : (
                    <span className="text-slate-400">Not dispatched</span>
                  )}
                </td>
                <td className="py-3 px-4 font-semibold text-slate-900">{o.orderStatus}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {formatINR(o.finalAmount)}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => openOrder(o)}
                    className="text-[#1543a8] hover:text-[#0c2c6b] font-semibold cursor-pointer"
                  >
                    Process
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order & Shipment Processing Modal */}
      {liveSelected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Order {liveSelected.id} — Fulfillment &amp; Shipping
                </h3>
                <p className="text-xs text-slate-500">
                  {liveSelected.customerName} · {liveSelected.deliveryAddress.city},{' '}
                  {liveSelected.deliveryAddress.state} ({liveSelected.deliveryAddress.pinCode})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <p className="font-semibold text-slate-900">Delivery Address</p>
                <p>{liveSelected.deliveryAddress.addressLine}</p>
                <p>
                  {liveSelected.deliveryAddress.street}, {liveSelected.deliveryAddress.city}
                </p>
                <p>
                  {liveSelected.deliveryAddress.district}, {liveSelected.deliveryAddress.state} –{' '}
                  {liveSelected.deliveryAddress.pinCode}
                </p>
                <p className="font-mono">+91 {liveSelected.deliveryAddress.mobile}</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <p className="font-semibold text-slate-900">Payment Summary</p>
                <p>Method: {liveSelected.paymentMethod}</p>
                <p>Status: {liveSelected.paymentStatus}</p>
                <p className="font-mono">Txn: {liveSelected.transactionId}</p>
                <p className="font-mono font-bold text-slate-900 pt-1">
                  Total: {formatINR(liveSelected.finalAmount)}
                </p>
              </div>
            </div>

            {/* Update Status & Courier Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateOrderStatus({
                  orderId: liveSelected.id,
                  status: nextStatus,
                  courierPartner: courier,
                  trackingNumber: awb,
                  expectedDeliveryDate: eta,
                  note,
                });
              }}
              className="p-4 border border-slate-200 rounded-xl space-y-3 text-xs"
            >
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Truck className="w-4 h-4 text-[#1543a8]" />
                <span>Update Order Status &amp; Courier Dispatch</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Order Status</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {ALL_ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Courier Partner</label>
                  <select
                    value={courier}
                    onChange={(e) => setCourier(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="BlueDart Surface Heavy">BlueDart Surface Heavy</option>
                    <option value="Shiprocket Surface Express">Shiprocket Surface Express</option>
                    <option value="Delhivery Heavy Cargo">Delhivery Heavy Cargo</option>
                    <option value="FutureFusion Dedicated Fleet">FutureFusion Dedicated Fleet</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">AWB / Tracking Number</label>
                  <input
                    type="text"
                    value={awb}
                    onChange={(e) => setAwb(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Expected Delivery</label>
                  <input
                    type="date"
                    value={eta}
                    onChange={(e) => setEta(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Dispatch / Status Note</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional note visible in customer tracking timeline..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex gap-2">
                  {liveSelected.paymentMethod === 'Cash on Delivery' &&
                    liveSelected.paymentStatus === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => markCodPaymentCollected(liveSelected.id)}
                        className="px-3 py-2 text-xs font-semibold border border-emerald-300 text-emerald-800 rounded-lg hover:bg-emerald-50 cursor-pointer"
                      >
                        Mark COD Collected
                      </button>
                    )}
                  {liveSelected.paymentStatus === 'Paid' && liveSelected.orderStatus !== 'Refunded' && (
                    <button
                      type="button"
                      onClick={() => processOrderRefund(liveSelected.id)}
                      className="px-3 py-2 text-xs font-semibold border border-rose-300 text-rose-700 rounded-lg hover:bg-rose-50 cursor-pointer"
                    >
                      Process Refund
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
                >
                  Save Order Update
                </button>
              </div>
            </form>

            {/* Timeline */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900">Tracking Timeline</p>
              {liveSelected.trackingTimeline.map((evt, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">{evt.status}</span> (
                    {formatDate(evt.date)}) — {evt.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
