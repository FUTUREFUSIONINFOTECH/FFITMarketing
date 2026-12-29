import React from 'react';
import { CheckCircle2, Printer, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate, formatINR } from '../../utils/format';
import { BRAND_LOGO_URL } from '../../data/media';

export const OrderConfirmationPage: React.FC = () => {
  const { orders, lastOrderId, cms, setCustomerView } = useStore();
  const order = orders.find((o) => o.id === lastOrderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-slate-600">No recent order found.</p>
        <button
          type="button"
          onClick={() => setCustomerView('products')}
          className="px-4 py-2 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg cursor-pointer"
        >
          Browse Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="no-print p-6 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Order {order.id} Confirmed
            </h1>
            <p className="text-sm text-slate-700 mt-1">
              Status: <span className="font-semibold">{order.orderStatus}</span> · Payment:{' '}
              <span className="font-semibold">{order.paymentStatus}</span> ({order.paymentMethod})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Tax Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => setCustomerView('account')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
          >
            <span>Track Order</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Printable GST Tax Invoice */}
      <div className="border border-slate-200 rounded-xl bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-2">
            <img
              src={BRAND_LOGO_URL}
              alt="FutureFusion Marketing"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain"
            />
            <p className="text-xs text-slate-500 max-w-sm">{cms.officeAddress}</p>
            <p className="text-xs font-mono text-slate-600">GSTIN: {cms.gstin}</p>
          </div>
          <div className="sm:text-right space-y-1">
            <p className="text-lg font-bold text-slate-900">Tax Invoice</p>
            <p className="text-xs font-mono text-slate-700">Order ID: {order.id}</p>
            <p className="text-xs font-mono text-slate-600">Date: {formatDate(order.orderDate)}</p>
            <p className="text-xs font-mono text-slate-600">Txn Ref: {order.transactionId}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-slate-900 mb-1">Billed &amp; Shipped To</p>
            <p className="font-semibold text-slate-800">{order.deliveryAddress.customerName}</p>
            <p>
              {order.deliveryAddress.addressLine}, {order.deliveryAddress.street}
            </p>
            <p>
              {order.deliveryAddress.city}, {order.deliveryAddress.district},{' '}
              {order.deliveryAddress.state} – {order.deliveryAddress.pinCode}
            </p>
            <p className="font-mono mt-1">Mobile: +91 {order.deliveryAddress.mobile}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold text-slate-900 mb-1">Payment &amp; Dispatch</p>
            <p>Method: {order.paymentMethod}</p>
            <p>Payment Status: {order.paymentStatus}</p>
            <p>Expected Delivery: {order.expectedDeliveryDate ? formatDate(order.expectedDeliveryDate) : '3–5 Business Days'}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-y border-slate-200">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-left">
                <th className="py-2.5 px-3 font-semibold">Item / SKU</th>
                <th className="py-2.5 px-3 font-semibold text-right">Qty</th>
                <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">GST %</th>
                <th className="py-2.5 px-3 font-semibold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="font-mono text-slate-500">{item.sku}</p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{item.quantity}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {formatINR(item.unitPrice)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{item.gstRate}%</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {formatINR(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Product Total</span>
              <span className="font-mono tabular-nums">{formatINR(order.productTotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.couponCode})</span>
                <span className="font-mono tabular-nums">−{formatINR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Included GST</span>
              <span className="font-mono tabular-nums">{formatINR(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Charges</span>
              <span className="font-mono tabular-nums">
                {order.shippingCharges === 0 ? 'Free' : formatINR(order.shippingCharges)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Grand Total (INR)</span>
              <span className="font-mono tabular-nums">{formatINR(order.finalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
