import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Heart,
  LogOut,
  MapPin,
  Package,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { INDIAN_STATES } from '../../data/seedData';
import { formatDate, formatINR } from '../../utils/format';
import { MediaImage } from '../MediaImage';

type AccountTab = 'orders' | 'addresses' | 'wishlist' | 'payments' | 'profile';

export const AccountPage: React.FC = () => {
  const {
    currentCustomer,
    orders,
    products,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    addCustomerAddress,
    deleteCustomerAddress,
    updateCustomerProfile,
    cancelCustomerOrder,
    requestOrderReturn,
    addToCart,
    toggleWishlist,
    openProductDetail,
    notify,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'otp'>('login');
  const [loginId, setLoginId] = useState('aravindhan.n@gmail.com');
  const [loginPw, setLoginPw] = useState('demo1234');
  const [otpMobile, setOtpMobile] = useState('9840123456');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [regForm, setRegForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [tab, setTab] = useState<AccountTab>('orders');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({
    fullName: currentCustomer?.fullName || '',
    email: currentCustomer?.email || '',
    mobile: currentCustomer?.mobile || '',
  });
  const [newAddr, setNewAddr] = useState({
    label: 'Office',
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

  React.useEffect(() => {
    if (currentCustomer) {
      setProfileForm({
        fullName: currentCustomer.fullName,
        email: currentCustomer.email,
        mobile: currentCustomer.mobile,
      });
    }
  }, [currentCustomer]);

  if (!currentCustomer) {
    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      loginCustomer(loginId, loginPw);
    };

    const handleRegister = (e: React.FormEvent) => {
      e.preventDefault();
      if (regForm.password !== regForm.confirmPassword) {
        notify('Passwords do not match.', 'error');
        return;
      }
      registerCustomer({
        fullName: regForm.fullName,
        email: regForm.email,
        mobile: regForm.mobile,
        password: regForm.password,
      });
    };

    const handleOtpLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (!otpSent) {
        setOtpSent(true);
        notify('Demo OTP 482910 sent to mobile.', 'info');
        return;
      }
      if (otpCode.trim().length < 4) {
        notify('Enter the 6-digit demo OTP (482910).', 'error');
        return;
      }
      loginCustomer(otpMobile);
    };

    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="ff-card p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Customer Account</h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in to manage EV product orders, delivery addresses, and GST invoices.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
            {(['login', 'otp', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setAuthMode(m)}
                className={`py-1.5 rounded-md transition-colors cursor-pointer ${
                  authMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {m === 'login' ? 'Email Login' : m === 'otp' ? 'Mobile OTP' : 'Register'}
              </button>
            ))}
          </div>

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Sign In
              </button>
              <p className="text-xs text-slate-500">
                Demo account: <span className="font-mono">aravindhan.n@gmail.com</span> /{' '}
                <span className="font-mono">demo1234</span>
              </p>
            </form>
          )}

          {authMode === 'otp' && (
            <form onSubmit={handleOtpLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Registered Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={otpMobile}
                  onChange={(e) => setOtpMobile(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              {otpSent && (
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Enter 6-Digit OTP (Demo: 482910)
                  </label>
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="482910"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                {otpSent ? 'Verify OTP & Sign In' : 'Send OTP'}
              </button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={regForm.fullName}
                onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={regForm.mobile}
                onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="password"
                required
                placeholder="Confirm Password"
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Create Account
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const myOrders = orders.filter((o) => o.customerId === currentCustomer.id);
  const wishlistProducts = products.filter((p) => currentCustomer.wishlist.includes(p.id));

  const tabs: { key: AccountTab; label: string; icon: React.ReactNode }[] = [
    { key: 'orders', label: `My Orders (${myOrders.length})`, icon: <Package className="w-4 h-4" /> },
    { key: 'addresses', label: `Addresses (${currentCustomer.addresses.length})`, icon: <MapPin className="w-4 h-4" /> },
    { key: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: <Heart className="w-4 h-4" /> },
    { key: 'payments', label: 'Payment History', icon: <CreditCard className="w-4 h-4" /> },
    { key: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {currentCustomer.fullName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {currentCustomer.email} · +91 {currentCustomer.mobile} · Member since{' '}
            {formatDate(currentCustomer.joinedDate)}
          </p>
        </div>
        <button
          type="button"
          onClick={logoutCustomer}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 border border-slate-200 rounded-xl p-2 bg-white space-y-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-[#f0f7ff] text-[#1543a8] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </aside>

        {/* Active Panel */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">My Orders &amp; Live Tracking</h2>
              {myOrders.length === 0 ? (
                <p className="text-sm text-slate-500 p-8 border border-slate-200 rounded-xl text-center">
                  You have not placed any orders yet.
                </p>
              ) : (
                myOrders.map((order) => {
                  const open = expandedOrderId === order.id || myOrders.length === 1;
                  const canCancel = ['Order Placed', 'Order Confirmed', 'Processing'].includes(
                    order.orderStatus
                  );
                  return (
                    <div
                      key={order.id}
                      className="ff-card overflow-hidden"
                    >
                      <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
                          <div>
                            <span className="text-slate-500 block">Order ID</span>
                            <span className="font-mono font-bold text-slate-900">{order.id}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Date</span>
                            <span className="font-mono text-slate-800">
                              {formatDate(order.orderDate)}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Total</span>
                            <span className="font-mono font-bold text-slate-900 tabular-nums">
                              {formatINR(order.finalAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Payment</span>
                            <span className="font-medium text-slate-800">
                              {order.paymentMethod} · {order.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-semibold ${
                              order.orderStatus === 'Delivered'
                                ? 'text-emerald-700'
                                : order.orderStatus === 'Cancelled'
                                ? 'text-rose-600'
                                : 'text-[#1543a8]'
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(expandedOrderId === order.id ? null : order.id)
                            }
                            className="text-xs font-semibold text-slate-700 hover:text-[#1543a8] underline cursor-pointer"
                          >
                            {open ? 'Hide Tracking' : 'Track Shipment'}
                          </button>
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        {order.items.map((item) => (
                          <div key={item.productId} className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-14 h-11 rounded-md overflow-hidden bg-slate-100 shrink-0">
                                <MediaImage
                                  src={item.imageKey}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-slate-500 font-mono tabular-nums">
                                  Qty {item.quantity} × {formatINR(item.unitPrice)}
                                </p>
                              </div>
                            </div>
                            <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 shrink-0">
                              {formatINR(item.subtotal)}
                            </span>
                          </div>
                        ))}

                        {open && (
                          <div className="pt-4 border-t border-slate-200 space-y-4">
                            {order.courierPartner && (
                              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                                  <Truck className="w-4 h-4 text-[#1543a8]" />
                                  {order.courierPartner}
                                </span>
                                <span className="font-mono">AWB: {order.trackingNumber}</span>
                                {order.expectedDeliveryDate && (
                                  <span>ETA: {formatDate(order.expectedDeliveryDate)}</span>
                                )}
                              </div>
                            )}

                            <div className="space-y-3">
                              {order.trackingTimeline.map((evt, idx) => (
                                <div key={idx} className="flex items-start gap-3 text-xs">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-semibold text-slate-900">
                                      {evt.status}{' '}
                                      <span className="font-mono font-normal text-slate-500 ml-1">
                                        · {formatDate(evt.date)}
                                      </span>
                                    </p>
                                    <p className="text-slate-600 mt-0.5">{evt.note}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => cancelCustomerOrder(order.id)}
                                  className="px-3.5 py-1.5 text-xs font-semibold border border-rose-300 text-rose-700 rounded-lg hover:bg-rose-50 cursor-pointer"
                                >
                                  Cancel Order
                                </button>
                              )}
                              {order.orderStatus === 'Delivered' && (
                                <button
                                  type="button"
                                  onClick={() => requestOrderReturn(order.id)}
                                  className="px-3.5 py-1.5 text-xs font-semibold border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                                >
                                  Request Return
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Saved Delivery Addresses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentCustomer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-5 ff-card flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1543a8]">{addr.label}</span>
                        <button
                          type="button"
                          onClick={() => deleteCustomerAddress(addr.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Delete address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {addr.customerName}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {addr.addressLine}, {addr.street}, {addr.city}, {addr.district},{' '}
                        {addr.state} – {addr.pinCode}
                      </p>
                      <p className="text-xs font-mono text-slate-700 mt-2">+91 {addr.mobile}</p>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCustomerAddress(newAddr);
                  setNewAddr({
                    ...newAddr,
                    addressLine: '',
                    street: '',
                    city: '',
                    district: '',
                    pinCode: '',
                    landmark: '',
                  });
                }}
                className="p-6 border border-slate-200 rounded-xl bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <h3 className="sm:col-span-2 text-sm font-bold text-slate-900">Add New Address</h3>
                <input
                  type="text"
                  required
                  placeholder="Label (Home / Site / Warehouse)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newAddr.customerName}
                  onChange={(e) => setNewAddr({ ...newAddr, customerName: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number"
                  value={newAddr.mobile}
                  onChange={(e) => setNewAddr({ ...newAddr, mobile: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Address Line"
                  value={newAddr.addressLine}
                  onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Locality"
                  value={newAddr.street}
                  onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="City / Village"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="District"
                  value={newAddr.district}
                  onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <select
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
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
                  placeholder="PIN Code"
                  value={newAddr.pinCode}
                  onChange={(e) => setNewAddr({ ...newAddr, pinCode: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Landmark"
                  value={newAddr.landmark}
                  onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <div className="sm:col-span-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Saved Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-slate-500 p-8 border border-slate-200 rounded-xl text-center">
                  No products in your wishlist yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 ff-card">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          onClick={() => openProductDetail(p.id)}
                          className="w-20 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 shrink-0 cursor-pointer"
                        >
                          <MediaImage src={p.imageKey} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p
                            onClick={() => openProductDetail(p.id)}
                            className="text-sm font-semibold text-slate-900 hover:text-[#1543a8] cursor-pointer truncate"
                          >
                            {p.name}
                          </p>
                          <p className="text-xs font-mono tabular-nums font-semibold text-slate-700 mt-1">
                            {formatINR(p.sellingPrice)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => addToCart(p.id, 1)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
                        >
                          Move to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Payment History</h2>
              <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                      <th className="py-3 px-4 font-semibold">Order ID</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold">Transaction ID</th>
                      <th className="py-3 px-4 font-semibold">Method</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {myOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900">{o.id}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{formatDate(o.orderDate)}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{o.transactionId}</td>
                        <td className="py-3 px-4 text-slate-700">{o.paymentMethod}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{o.paymentStatus}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {formatINR(o.finalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateCustomerProfile(profileForm);
              }}
              className="p-6 ff-card max-w-lg space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={profileForm.mobile}
                  onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
