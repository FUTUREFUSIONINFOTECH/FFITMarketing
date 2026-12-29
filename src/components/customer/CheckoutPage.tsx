import React, { useState } from 'react';
import { CheckCircle2, Lock, MapPin, Plus, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { INDIAN_STATES } from '../../data/seedData';
import { Address, PaymentMethod } from '../../types';
import { formatINR } from '../../utils/format';

const PAYMENT_OPTIONS: { method: PaymentMethod; subtitle: string }[] = [
  { method: 'UPI', subtitle: 'Instant UPI ID / QR via Razorpay' },
  { method: 'Google Pay', subtitle: 'Verified GPay UPI checkout' },
  { method: 'PhonePe', subtitle: 'Verified PhonePe UPI checkout' },
  { method: 'Debit Card', subtitle: 'Visa, Mastercard, RuPay' },
  { method: 'Credit Card', subtitle: 'Domestic & Corporate Cards' },
  { method: 'Net Banking', subtitle: 'SBI, HDFC, ICICI, Axis & 40+ Banks' },
  { method: 'Cash on Delivery', subtitle: 'Pay on delivery (Orders up to ₹75,000)' },
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    currentCustomer,
    coupons,
    addCustomerAddress,
    placeOrder,
    setCustomerView,
    notify,
  } = useStore();

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    currentCustomer?.addresses[0]?.id || ''
  );
  const [addingAddress, setAddingAddress] = useState<boolean>(
    !currentCustomer || currentCustomer.addresses.length === 0
  );
  const [newAddr, setNewAddr] = useState<Omit<Address, 'id'>>({
    label: 'Home / Site',
    customerName: currentCustomer?.fullName || '',
    mobile: currentCustomer?.mobile || '',
    addressLine: '',
    street: '',
    city: '',
    district: '',
    state: 'Tamil Nadu',
    pinCode: '',
    landmark: '',
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('aravindhan@okicici');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyingGateway, setVerifyingGateway] = useState(false);

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: (typeof products)[number] } => Boolean(x));

  if (!currentCustomer) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to complete checkout</h1>
        <p className="text-sm text-slate-600">
          Log in or register a customer account so you can save delivery addresses, receive GST
          invoices, and track shipments.
        </p>
        <button
          type="button"
          onClick={() => setCustomerView('account')}
          className="px-5 py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
        >
          Go to Login / Register
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">No items in cart</h1>
        <button
          type="button"
          onClick={() => setCustomerView('products')}
          className="px-5 py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
        >
          Browse EV Catalogue
        </button>
      </div>
    );
  }

  const productTotal = items.reduce((s, i) => s + i.product.sellingPrice * i.quantity, 0);
  const appliedCoupon = coupons.find((c) => c.code === appliedCouponCode && c.active);
  const discountAmount = appliedCoupon
    ? appliedCoupon.discountType === 'percent'
      ? Math.round((productTotal * appliedCoupon.value) / 100)
      : appliedCoupon.value
    : 0;
  const shipping = productTotal >= 15000 ? 0 : 350;
  const netPayable = Math.max(0, productTotal - discountAmount) + shipping;
  const gstPortion = Math.round(
    Math.max(0, productTotal - discountAmount) - Math.max(0, productTotal - discountAmount) / 1.18
  );

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const match = coupons.find((c) => c.active && c.code === code);
    if (!match) {
      notify('Invalid coupon code. Try EVSTART500 or FFM10.', 'error');
      return;
    }
    if (productTotal < match.minOrderAmount) {
      notify(`Minimum order value of ${formatINR(match.minOrderAmount)} required for ${code}.`, 'error');
      return;
    }
    setAppliedCouponCode(match.code);
    notify(`Coupon ${match.code} applied.`);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.customerName || !newAddr.mobile || !newAddr.addressLine || !newAddr.city || !newAddr.pinCode) {
      notify('Please complete all required delivery address fields.', 'error');
      return;
    }
    const created = addCustomerAddress(newAddr);
    if (created) {
      setSelectedAddressId(created.id);
      setAddingAddress(false);
    }
  };

  const handleConfirmOrder = (simulateFailure = false) => {
    setErrorMsg(null);
    const address = currentCustomer.addresses.find((a) => a.id === selectedAddressId);
    if (!address) {
      setErrorMsg('Please select or save a delivery address before placing your order.');
      return;
    }
    if (paymentMethod === 'Cash on Delivery' && netPayable > 75000) {
      setErrorMsg('Cash on Delivery is available up to ₹75,000. Please select UPI, Card, or Net Banking.');
      return;
    }

    setVerifyingGateway(true);
    setTimeout(() => {
      const res = placeOrder({
        address,
        paymentMethod,
        couponCode: appliedCouponCode,
        simulateFailure,
      });
      setVerifyingGateway(false);
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-600 mt-1">
          Verify delivery address, review GST totals, and complete payment via Razorpay or COD.
        </p>
      </div>

      {errorMsg && (
        <div className="mt-6 p-4 rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Step 1: Delivery Address */}
          <section className="border border-slate-200 rounded-xl p-6 bg-white space-y-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1543a8]" />
                <h2 className="text-base font-bold text-slate-900">1. Delivery Address</h2>
              </div>
              <button
                type="button"
                onClick={() => setAddingAddress((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{addingAddress ? 'Choose Saved Address' : 'Add New Address'}</span>
              </button>
            </div>

            {!addingAddress && currentCustomer.addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentCustomer.addresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#1543a8] bg-[#f0f7ff]/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">{addr.label}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#1543a8]" />}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1.5">
                        {addr.customerName}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {addr.addressLine}, {addr.street}, {addr.city}, {addr.district},{' '}
                        {addr.state} – {addr.pinCode}
                      </p>
                      {addr.landmark && (
                        <p className="text-xs text-slate-500 mt-0.5">Landmark: {addr.landmark}</p>
                      )}
                      <p className="text-xs font-mono text-slate-700 mt-2">+91 {addr.mobile}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Recipient Full Name *"
                  value={newAddr.customerName}
                  onChange={(e) => setNewAddr({ ...newAddr, customerName: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-Digit Mobile Number *"
                  value={newAddr.mobile}
                  onChange={(e) => setNewAddr({ ...newAddr, mobile: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="House / Flat / Plot No. *"
                  value={newAddr.addressLine}
                  onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Road / Locality *"
                  value={newAddr.street}
                  onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Village / Town / City *"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="District *"
                  value={newAddr.district}
                  onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-Digit PIN Code *"
                  value={newAddr.pinCode}
                  onChange={(e) => setNewAddr({ ...newAddr, pinCode: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
                <input
                  type="text"
                  placeholder="Landmark (Optional)"
                  value={newAddr.landmark}
                  onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    Save &amp; Use Address
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Step 2: Payment Method */}
          <section className="border border-slate-200 rounded-xl p-6 bg-white space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#1543a8]" />
                <h2 className="text-base font-bold text-slate-900">2. Payment Gateway &amp; COD</h2>
              </div>
              <span className="text-xs text-slate-500">Razorpay Verified · INR</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const isCodBlocked = opt.method === 'Cash on Delivery' && netPayable > 75000;
                const active = paymentMethod === opt.method;
                return (
                  <button
                    key={opt.method}
                    type="button"
                    disabled={isCodBlocked}
                    onClick={() => setPaymentMethod(opt.method)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      active
                        ? 'border-[#1543a8] bg-[#f0f7ff]/40'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{opt.method}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{opt.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {(paymentMethod === 'UPI' ||
              paymentMethod === 'Google Pay' ||
              paymentMethod === 'PhonePe') && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Enter UPI ID for Razorpay Verification
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full sm:w-80 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>
            )}

            <div className="text-xs text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Online payments are verified server-side before confirming inventory deduction. COD
                orders are logged as Payment Pending until collection on delivery.
              </span>
            </div>
          </section>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-4 border border-slate-200 rounded-xl p-6 bg-slate-50 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-200">
            Order Review ({items.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{product.name}</p>
                  <p className="text-slate-500 font-mono tabular-nums">
                    Qty {quantity} × {formatINR(product.sellingPrice)}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-semibold text-slate-900 shrink-0">
                  {formatINR(product.sellingPrice * quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">Promo Coupon</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="EVSTART500 or FFM10"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white uppercase font-mono"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Apply
              </button>
            </div>
            {appliedCouponCode && (
              <p className="text-xs text-emerald-700 font-medium">
                Applied {appliedCouponCode} (−{formatINR(discountAmount)})
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm pt-3 border-t border-slate-200">
            <div className="flex justify-between text-slate-600">
              <span>Items Total</span>
              <span className="font-mono tabular-nums">{formatINR(productTotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon Discount</span>
                <span className="font-mono tabular-nums">−{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Included 18% GST</span>
              <span className="font-mono tabular-nums">{formatINR(gstPortion)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-mono tabular-nums">
                {shipping === 0 ? 'Free' : formatINR(shipping)}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
              <span className="font-bold text-slate-900">Total Payable</span>
              <span className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                {formatINR(netPayable)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={verifyingGateway}
            onClick={() => handleConfirmOrder(false)}
            className="w-full py-3 px-4 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {verifyingGateway
              ? 'Verifying Payment...'
              : paymentMethod === 'Cash on Delivery'
              ? `Place COD Order · ${formatINR(netPayable)}`
              : `Pay ${formatINR(netPayable)} via ${paymentMethod}`}
          </button>

          {paymentMethod !== 'Cash on Delivery' && (
            <button
              type="button"
              disabled={verifyingGateway}
              onClick={() => handleConfirmOrder(true)}
              className="w-full py-2 px-3 text-xs font-medium text-slate-600 hover:text-rose-700 border border-slate-200 rounded-lg bg-white transition-colors cursor-pointer"
            >
              Simulate Failed Payment Check
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
