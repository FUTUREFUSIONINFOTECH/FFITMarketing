import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  Address,
  AdminUser,
  AppPortal,
  AuditLog,
  CareerApplication,
  CareerApplicationStatus,
  CareerEmailStatus,
  CartItem,
  Category,
  Coupon,
  CustomerAccount,
  CustomerView,
  EnquiryFollowUp,
  EnquiryQuotation,
  EnquiryStatus,
  EvStationEnquiry,
  InventoryTransaction,
  JobVacancy,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductEnquiry,
  ProductReview,
  WebsiteContent,
  AdminView,
} from '../types';
import {
  SEED_ADMINS,
  SEED_AUDIT_LOGS,
  SEED_CATEGORIES,
  SEED_CMS,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_ENQUIRIES,
  SEED_INVENTORY_TXNS,
  SEED_JOB_VACANCIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from '../data/seedData';

const STORAGE_KEY = 'ffm_platform_state_v4';

// Increase this value whenever the default CMS content in seedData.ts changes.
const CMS_SEED_VERSION_KEY = 'ffm_cms_seed_version';
const CMS_SEED_VERSION = '2026-12-30-1';

interface PersistedState {
  categories: Category[];
  products: Product[];
  customers: CustomerAccount[];
  orders: Order[];
  enquiries: EvStationEnquiry[];
  productEnquiries: ProductEnquiry[];
  jobVacancies: JobVacancy[];
  careerApplications: CareerApplication[];
  inventoryTxns: InventoryTransaction[];
  coupons: Coupon[];
  cms: WebsiteContent;
  auditLogs: AuditLog[];
  cart: CartItem[];
  currentCustomerId: string | null;
  currentAdminId: string;
}

const DEFAULT_STATE: PersistedState = {
  categories: SEED_CATEGORIES,
  products: SEED_PRODUCTS,
  customers: SEED_CUSTOMERS,
  orders: SEED_ORDERS,
  enquiries: SEED_ENQUIRIES,
  productEnquiries: [],
  jobVacancies: SEED_JOB_VACANCIES,
  careerApplications: [],
  inventoryTxns: SEED_INVENTORY_TXNS,
  coupons: SEED_COUPONS,
  cms: SEED_CMS,
  auditLogs: SEED_AUDIT_LOGS,
  cart: [{ productId: 'prod-ac-7kw', quantity: 1 }],
  currentCustomerId: 'cust-001',
  currentAdminId: 'adm-1',
};

function loadInitialState(): PersistedState {
  try {
    // Remove obsolete storage versions from earlier app releases.
    localStorage.removeItem('ffm_platform_state_v1');
    localStorage.removeItem('ffm_platform_state_v2');
    localStorage.removeItem('ffm_platform_state_v3');

    const raw = localStorage.getItem(STORAGE_KEY);

    // First visit: use the current seed data.
    if (!raw) {
      localStorage.setItem(CMS_SEED_VERSION_KEY, CMS_SEED_VERSION);
      return DEFAULT_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const savedCmsVersion = localStorage.getItem(CMS_SEED_VERSION_KEY);

    // When the developer changes the CMS seed version, refresh CMS only.
    // All other saved demo data (customers, orders, products, enquiries, etc.)
    // remains untouched.
    const shouldRefreshCms = savedCmsVersion !== CMS_SEED_VERSION;

    const nextState: PersistedState = {
      ...DEFAULT_STATE,
      ...parsed,

      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : SEED_CATEGORIES,

      products: Array.isArray(parsed.products)
        ? parsed.products
        : SEED_PRODUCTS,

      customers: Array.isArray(parsed.customers)
        ? parsed.customers
        : SEED_CUSTOMERS,

      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : SEED_ORDERS,

      enquiries: Array.isArray(parsed.enquiries)
        ? parsed.enquiries
        : SEED_ENQUIRIES,

      productEnquiries: Array.isArray(parsed.productEnquiries)
        ? parsed.productEnquiries
        : [],

      jobVacancies: Array.isArray(parsed.jobVacancies)
        ? parsed.jobVacancies
        : SEED_JOB_VACANCIES,

      careerApplications: Array.isArray(parsed.careerApplications)
        ? parsed.careerApplications
        : [],

      inventoryTxns: Array.isArray(parsed.inventoryTxns)
        ? parsed.inventoryTxns
        : SEED_INVENTORY_TXNS,

      coupons: Array.isArray(parsed.coupons)
        ? parsed.coupons
        : SEED_COUPONS,

      cms: shouldRefreshCms
        ? SEED_CMS
        : (parsed.cms || SEED_CMS),

      auditLogs: Array.isArray(parsed.auditLogs)
        ? parsed.auditLogs
        : SEED_AUDIT_LOGS,

      cart: Array.isArray(parsed.cart)
        ? parsed.cart
        : DEFAULT_STATE.cart,

      currentCustomerId:
        parsed.currentCustomerId !== undefined
          ? parsed.currentCustomerId
          : DEFAULT_STATE.currentCustomerId,

      currentAdminId:
        parsed.currentAdminId || DEFAULT_STATE.currentAdminId,
    };

    // Mark this CMS seed version as applied.
    localStorage.setItem(CMS_SEED_VERSION_KEY, CMS_SEED_VERSION);

    return nextState;
  } catch (error) {
    console.error('Failed to load saved website state:', error);
    return DEFAULT_STATE;
  }
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  // Navigation
  portal: AppPortal;
  setPortal: (portal: AppPortal) => void;
  customerView: CustomerView;
  setCustomerView: (view: CustomerView) => void;
  adminView: AdminView;
  setAdminView: (view: AdminView) => void;
  selectedProductId: string | null;
  openProductDetail: (productId: string) => void;
  lastOrderId: string | null;
  catalogCategoryFilter: string;
  setCatalogCategoryFilter: (catId: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  navigateToCatalogWithCategory: (catId: string) => void;
  navigateToCatalogWithSearch: (q: string) => void;

  // Data
  categories: Category[];
  products: Product[];
  customers: CustomerAccount[];
  orders: Order[];
  enquiries: EvStationEnquiry[];
  productEnquiries: ProductEnquiry[];
  jobVacancies: JobVacancy[];
  careerApplications: CareerApplication[];
  inventoryTxns: InventoryTransaction[];
  coupons: Coupon[];
  cms: WebsiteContent;
  auditLogs: AuditLog[];
  cart: CartItem[];
  currentCustomer: CustomerAccount | null;
  admins: AdminUser[];
  currentAdmin: AdminUser;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  // Customer Cart & Wishlist
  addToCart: (productId: string, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Customer Auth & Profile
  loginCustomer: (emailOrMobile: string, password?: string) => boolean;
  registerCustomer: (data: { fullName: string; email: string; mobile: string; password: string }) => boolean;
  logoutCustomer: () => void;
  addCustomerAddress: (addr: Omit<Address, 'id'>) => Address | null;
  deleteCustomerAddress: (addrId: string) => void;
  updateCustomerProfile: (updates: { fullName: string; mobile: string; email: string }) => void;

  // Orders & Reviews
  placeOrder: (payload: {
    address: Address;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    simulateFailure?: boolean;
  }) => { ok: boolean; orderId?: string; error?: string };
  cancelCustomerOrder: (orderId: string) => void;
  requestOrderReturn: (orderId: string) => void;
  submitProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verifiedPurchase' | 'approved'>) => void;

  // Enquiries & Support
  submitEvEnquiry: (
    data: Omit<EvStationEnquiry, 'id' | 'submittedDate' | 'assignedStaff' | 'status' | 'followUps'>
  ) => EvStationEnquiry;
  submitProductOrContactEnquiry: (data: Omit<ProductEnquiry, 'id' | 'date'>) => void;
  submitCareerApplication: (app: CareerApplication) => void;
  updateCareerApplication: (
    id: string,
    updates: {
      status?: CareerApplicationStatus;
      adminNotes?: string;
      emailStatus?: CareerEmailStatus;
    }
  ) => void;
  deleteCareerApplication: (id: string) => void;
  saveJobVacancy: (vacancy: JobVacancy, isNew: boolean) => void;
  deleteJobVacancy: (vacancyId: string) => void;

  // Admin Actions
  switchAdminRole: (adminId: string) => void;
  saveProduct: (product: Product, isNew: boolean) => void;
  deleteProduct: (productId: string) => void;
  saveCategory: (category: Category, isNew: boolean) => void;
  deleteCategory: (categoryId: string) => void;
  recordStockMovement: (payload: {
    productId: string;
    type: 'Purchase In' | 'Adjustment' | 'Damaged';
    quantityChange: number;
    reference: string;
    supplier?: string;
    notes: string;
  }) => void;
  updateOrderStatus: (payload: {
    orderId: string;
    status: OrderStatus;
    courierPartner?: string;
    trackingNumber?: string;
    expectedDeliveryDate?: string;
    note?: string;
  }) => void;
  markCodPaymentCollected: (orderId: string) => void;
  processOrderRefund: (orderId: string) => void;
  updateEnquiryRecord: (payload: {
    enquiryId: string;
    status?: EnquiryStatus;
    assignedStaff?: string;
    estimatedCost?: number;
    followUp?: Omit<EnquiryFollowUp, 'id' | 'date'>;
  }) => void;
  saveEnquiryQuotation: (enquiryId: string, quotation: Omit<EnquiryQuotation, 'id' | 'createdAt'>) => void;
  updateCmsContent: (cms: WebsiteContent) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [portal, setPortal] = useState<AppPortal>('customer');
  const [customerView, setCustomerView] = useState<CustomerView>('home');
  const [adminView, setAdminView] = useState<AdminView>('dashboard');
  const [selectedProductId, setSelectedProductId] = useState<string | null>('prod-ac-7kw');
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('all');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      try {
        const lightState: PersistedState = {
          ...state,
          careerApplications: state.careerApplications.map((app) => ({
            ...app,
            resume: { ...app.resume, base64Data: '' },
          })),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lightState));
      } catch {
        // Ignore storage quota errors in sandboxed iframes
      }
    }
  }, [state]);

  const notify = (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentCustomer = useMemo(
    () => state.customers.find((c) => c.id === state.currentCustomerId) || null,
    [state.customers, state.currentCustomerId]
  );

  const currentAdmin = useMemo(
    () => SEED_ADMINS.find((a) => a.id === state.currentAdminId) || SEED_ADMINS[0],
    [state.currentAdminId]
  );

  const appendAudit = (prev: PersistedState, module: string, action: string, details: string): AuditLog[] => {
    const admin = SEED_ADMINS.find((a) => a.id === prev.currentAdminId) || SEED_ADMINS[0];
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const entry: AuditLog = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      timestamp: stamp,
      staff: admin.name,
      role: admin.role,
      module,
      action,
      details,
    };
    return [entry, ...prev.auditLogs].slice(0, 60);
  };

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setCustomerView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCatalogWithCategory = (catId: string) => {
    setCatalogCategoryFilter(catId);
    setPortal('customer');
    setCustomerView('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCatalogWithSearch = (q: string) => {
    setGlobalSearch(q);
    setCatalogCategoryFilter('all');
    setPortal('customer');
    setCustomerView('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart & Wishlist
  const addToCart = (productId: string, quantity = 1): boolean => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.status !== 'Active' || product.stock <= 0) {
      notify('This product is currently out of stock.', 'error');
      return false;
    }
    const existing = state.cart.find((item) => item.productId === productId);
    const desiredQty = (existing ? existing.quantity : 0) + quantity;
    if (desiredQty > product.stock) {
      notify(`Only ${product.stock} unit(s) available in stock for ${product.name}.`, 'error');
      return false;
    }
    setState((prev) => ({
      ...prev,
      cart: existing
        ? prev.cart.map((item) =>
            item.productId === productId ? { ...item, quantity: desiredQty } : item
          )
        : [...prev.cart, { productId, quantity }],
    }));
    notify(`Added ${product.name} to cart.`);
    return true;
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    if (quantity > product.stock) {
      notify(`Maximum available stock is ${product.stock} unit(s).`, 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      ),
    }));
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.productId !== productId),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const toggleWishlist = (productId: string) => {
    if (!currentCustomer) {
      notify('Please sign in to save items to your wishlist.', 'info');
      setCustomerView('account');
      return;
    }
    const exists = currentCustomer.wishlist.includes(productId);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? {
              ...c,
              wishlist: exists
                ? c.wishlist.filter((id) => id !== productId)
                : [...c.wishlist, productId],
            }
          : c
      ),
    }));
    notify(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
  };

  // Customer Auth
  const loginCustomer = (emailOrMobile: string, password?: string): boolean => {
    const clean = emailOrMobile.trim().toLowerCase();
    const match = state.customers.find(
      (c) => c.email.toLowerCase() === clean || c.mobile === emailOrMobile.trim()
    );
    if (!match) {
      notify('No account found with those details. Try registering or use demo login.', 'error');
      return false;
    }
    if (password && match.passwordHash !== password) {
      notify('Incorrect password. Demo accounts use "demo1234".', 'error');
      return false;
    }
    setState((prev) => ({ ...prev, currentCustomerId: match.id }));
    notify(`Welcome back, ${match.fullName}.`);
    return true;
  };

  const registerCustomer = (data: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }): boolean => {
    const exists = state.customers.some(
      (c) => c.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      notify('An account with this email already exists. Please sign in.', 'error');
      return false;
    }
    const newCust: CustomerAccount = {
      id: `cust-${Date.now().toString().slice(-5)}`,
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      mobile: data.mobile.trim(),
      passwordHash: data.password,
      joinedDate: new Date().toISOString().slice(0, 10),
      addresses: [],
      wishlist: [],
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      currentCustomerId: newCust.id,
    }));
    notify(`Account created for ${newCust.fullName}.`);
    return true;
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, currentCustomerId: null }));
    notify('Signed out of customer account.', 'info');
  };

  const addCustomerAddress = (addr: Omit<Address, 'id'>): Address | null => {
    if (!currentCustomer) return null;
    const newAddr: Address = { ...addr, id: `addr-${Date.now().toString().slice(-5)}` };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? { ...c, addresses: [...c.addresses, newAddr] }
          : c
      ),
    }));
    notify('Delivery address saved.');
    return newAddr;
  };

  const deleteCustomerAddress = (addrId: string) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? { ...c, addresses: c.addresses.filter((a) => a.id !== addrId) }
          : c
      ),
    }));
    notify('Address removed.', 'info');
  };

  const updateCustomerProfile = (updates: { fullName: string; mobile: string; email: string }) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id ? { ...c, ...updates } : c
      ),
    }));
    notify('Profile updated.');
  };

  // Checkout & Orders
  const placeOrder = (payload: {
    address: Address;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    simulateFailure?: boolean;
  }): { ok: boolean; orderId?: string; error?: string } => {
    if (!currentCustomer) {
      return { ok: false, error: 'Please sign in before placing an order.' };
    }
    if (state.cart.length === 0) {
      return { ok: false, error: 'Your shopping cart is empty.' };
    }
    if (payload.simulateFailure) {
      notify('Payment verification failed at gateway. No order was created.', 'error');
      return { ok: false, error: 'Payment declined by bank/gateway. Please retry or select COD.' };
    }

    // Verify stock for every item
    const snapshots: OrderItemSnapshot[] = [];
    for (const item of state.cart) {
      const prod = state.products.find((p) => p.id === item.productId);
      if (!prod || prod.status !== 'Active' || prod.stock < item.quantity) {
        const msg = `Insufficient stock for ${prod ? prod.name : 'selected item'}.`;
        notify(msg, 'error');
        return { ok: false, error: msg };
      }
      snapshots.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        brand: prod.brand,
        imageKey: prod.imageKey,
        unitPrice: prod.sellingPrice,
        mrp: prod.mrp,
        gstRate: prod.gstRate,
        quantity: item.quantity,
        subtotal: prod.sellingPrice * item.quantity,
      });
    }

    const productTotal = snapshots.reduce((sum, s) => sum + s.subtotal, 0);
    let discountAmount = 0;
    let appliedCoupon: string | undefined;
    if (payload.couponCode) {
      const coupon = state.coupons.find(
        (c) => c.active && c.code.toUpperCase() === payload.couponCode!.trim().toUpperCase()
      );
      if (coupon && productTotal >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === 'percent'
            ? Math.round((productTotal * coupon.value) / 100)
            : coupon.value;
        appliedCoupon = coupon.code;
      }
    }

    const shippingCharges = productTotal >= 15000 ? 0 : 350;
    const netAmount = Math.max(0, productTotal - discountAmount);
    const taxAmount = Math.round(netAmount - netAmount / 1.18);
    const finalAmount = netAmount + shippingCharges;

    const isCod = payload.paymentMethod === 'Cash on Delivery';
    if (isCod && finalAmount > 75000) {
      return {
        ok: false,
        error: 'Cash on Delivery is limited to orders up to ₹75,000. Please use UPI, Card, or Net Banking.',
      };
    }

    const nextSeq = state.orders.length + 44;
    const orderId = `FFM-2026-${String(nextSeq).padStart(5, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    const etaDate = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

    const newOrder: Order = {
      id: orderId,
      customerId: currentCustomer.id,
      customerName: payload.address.customerName || currentCustomer.fullName,
      customerEmail: currentCustomer.email,
      customerMobile: payload.address.mobile || currentCustomer.mobile,
      orderDate: today,
      items: snapshots,
      productTotal,
      discountAmount,
      couponCode: appliedCoupon,
      taxAmount,
      shippingCharges,
      finalAmount,
      deliveryAddress: payload.address,
      paymentMethod: payload.paymentMethod,
      paymentGateway: isCod ? 'COD' : 'Razorpay',
      paymentStatus: isCod ? 'Pending' : 'Paid',
      gatewayVerified: !isCod,
      transactionId: isCod
        ? `COD-PENDING-${String(nextSeq).padStart(5, '0')}`
        : `pay_RZP${Date.now().toString().slice(-10)}`,
      orderStatus: isCod ? 'Order Placed' : 'Order Confirmed',
      expectedDeliveryDate: etaDate,
      trackingTimeline: isCod
        ? [
            {
              status: 'Order Placed',
              date: today,
              note: 'COD order placed. Payment pending collection upon delivery.',
            },
          ]
        : [
            {
              status: 'Order Placed',
              date: today,
              note: `Online payment via ${payload.paymentMethod} verified via Razorpay webhook.`,
            },
            {
              status: 'Order Confirmed',
              date: today,
              note: 'Inventory reserved and order automatically confirmed.',
            },
          ],
    };

    const newTxns: InventoryTransaction[] = snapshots.map((snap, idx) => {
      const prod = state.products.find((p) => p.id === snap.productId)!;
      return {
        id: `TXN-${Date.now().toString().slice(-4)}${idx}`,
        productId: snap.productId,
        productName: snap.name,
        sku: snap.sku,
        type: 'Order Out',
        quantityChange: -snap.quantity,
        balanceAfter: Math.max(0, prod.stock - snap.quantity),
        reference: orderId,
        staff: 'Checkout Engine',
        date: today,
        notes: `Stock deducted for ${orderId} (${payload.paymentMethod}).`,
      };
    });

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
      products: prev.products.map((prod) => {
        const snap = snapshots.find((s) => s.productId === prod.id);
        if (!snap) return prod;
        const nextStock = Math.max(0, prod.stock - snap.quantity);
        return {
          ...prod,
          stock: nextStock,
          reservedStock: prod.reservedStock + snap.quantity,
          status: nextStock === 0 ? 'Out of Stock' : prod.status,
        };
      }),
      inventoryTxns: [...newTxns, ...prev.inventoryTxns],
    }));

    setLastOrderId(orderId);
    setCustomerView('order-confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`Order ${orderId} placed successfully.`);
    return { ok: true, orderId };
  };

  const cancelCustomerOrder = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    if (!target || ['Delivered', 'Cancelled', 'Refunded'].includes(target.orderStatus)) return;
    const today = new Date().toISOString().slice(0, 10);

    const restoreTxns: InventoryTransaction[] = target.items.map((item, idx) => {
      const prod = state.products.find((p) => p.id === item.productId);
      const nextBal = (prod ? prod.stock : 0) + item.quantity;
      return {
        id: `TXN-C${Date.now().toString().slice(-4)}${idx}`,
        productId: item.productId,
        productName: item.name,
        sku: item.sku,
        type: 'Order Cancelled Return',
        quantityChange: item.quantity,
        balanceAfter: nextBal,
        reference: orderId,
        staff: 'Customer Self-Service',
        date: today,
        notes: `Inventory automatically restored upon cancellation of ${orderId}.`,
      };
    });

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: 'Cancelled',
              trackingTimeline: [
                ...o.trackingTimeline,
                { status: 'Cancelled', date: today, note: 'Cancelled by customer; stock restored.' },
              ],
            }
          : o
      ),
      products: prev.products.map((prod) => {
        const line = target.items.find((i) => i.productId === prod.id);
        if (!line) return prod;
        const restored = prod.stock + line.quantity;
        return {
          ...prod,
          stock: restored,
          reservedStock: Math.max(0, prod.reservedStock - line.quantity),
          status: prod.status === 'Out of Stock' && restored > 0 ? 'Active' : prod.status,
        };
      }),
      inventoryTxns: [...restoreTxns, ...prev.inventoryTxns],
    }));
    notify(`Order ${orderId} cancelled and inventory restored.`, 'info');
  };

  const requestOrderReturn = (orderId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: 'Return Requested',
              trackingTimeline: [
                ...o.trackingTimeline,
                { status: 'Return Requested', date: today, note: 'Return request submitted by customer.' },
              ],
            }
          : o
      ),
    }));
    notify(`Return request submitted for ${orderId}. Our support team will contact you.`, 'info');
  };

  const submitProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verifiedPurchase' | 'approved'>
  ) => {
    const newRev: ProductReview = {
      ...review,
      id: `rev-${Date.now().toString().slice(-5)}`,
      date: new Date().toISOString().slice(0, 10),
      verifiedPurchase: true,
      approved: true,
    };
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [newRev, ...p.reviews];
        const avg =
          nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length;
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: p.reviewCount + 1,
          rating: Number(avg.toFixed(1)),
        };
      }),
    }));
    notify('Thank you — your review has been published.');
  };

  // EV Station Enquiries
  const submitEvEnquiry = (
    data: Omit<EvStationEnquiry, 'id' | 'submittedDate' | 'assignedStaff' | 'status' | 'followUps'>
  ): EvStationEnquiry => {
    const nextNum = state.enquiries.length + 21;
    const id = `FFM-EV-${String(nextNum).padStart(5, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    const created: EvStationEnquiry = {
      ...data,
      id,
      submittedDate: today,
      assignedStaff: 'Unassigned',
      status: 'New',
      followUps: [],
    };
    setState((prev) => ({
      ...prev,
      enquiries: [created, ...prev.enquiries],
    }));
    notify(`EV Station Enquiry ${id} submitted successfully.`);
    return created;
  };

  const submitProductOrContactEnquiry = (data: Omit<ProductEnquiry, 'id' | 'date'>) => {
    const entry: ProductEnquiry = {
      ...data,
      id: `INQ-${Date.now().toString().slice(-5)}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      productEnquiries: [entry, ...prev.productEnquiries],
    }));
    notify('Enquiry received. Our team will respond within 1 business day.');
  };

  const submitCareerApplication = (app: CareerApplication) => {
    setState((prev) => ({
      ...prev,
      careerApplications: [app, ...prev.careerApplications],
      auditLogs: appendAudit(
        prev,
        'Careers',
        'New Application Received',
        `${app.id} — ${app.fullName} applied for ${app.designation}.`
      ),
    }));
  };

  const updateCareerApplication = (
    id: string,
    updates: {
      status?: CareerApplicationStatus;
      adminNotes?: string;
      emailStatus?: CareerEmailStatus;
    }
  ) => {
    setState((prev) => ({
      ...prev,
      careerApplications: prev.careerApplications.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
      auditLogs: appendAudit(
        prev,
        'Careers',
        'Updated Application',
        `${id}${updates.status ? ` → ${updates.status}` : ''}${
          updates.emailStatus ? ` (email: ${updates.emailStatus})` : ''
        }`
      ),
    }));
  };

  const deleteCareerApplication = (id: string) => {
    setState((prev) => ({
      ...prev,
      careerApplications: prev.careerApplications.filter((a) => a.id !== id),
      auditLogs: appendAudit(prev, 'Careers', 'Deleted Application', `Removed ${id}.`),
    }));
    notify(`Application ${id} removed.`, 'info');
  };

  const saveJobVacancy = (vacancy: JobVacancy, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      jobVacancies: isNew
        ? [vacancy, ...prev.jobVacancies]
        : prev.jobVacancies.map((v) => (v.id === vacancy.id ? vacancy : v)),
      auditLogs: appendAudit(
        prev,
        'Careers',
        isNew ? 'Posted Vacancy' : 'Updated Vacancy',
        `${vacancy.title} (${vacancy.department}) — ${vacancy.active ? 'Active' : 'Closed'}`
      ),
    }));
    notify(isNew ? `Vacancy "${vacancy.title}" published.` : `Vacancy "${vacancy.title}" updated.`);
  };

  const deleteJobVacancy = (vacancyId: string) => {
    setState((prev) => ({
      ...prev,
      jobVacancies: prev.jobVacancies.filter((v) => v.id !== vacancyId),
      auditLogs: appendAudit(prev, 'Careers', 'Deleted Vacancy', `Removed vacancy ${vacancyId}.`),
    }));
    notify('Job vacancy removed.', 'info');
  };

  // Admin Actions
  const switchAdminRole = (adminId: string) => {
    setState((prev) => ({ ...prev, currentAdminId: adminId }));
    const next = SEED_ADMINS.find((a) => a.id === adminId);
    if (next) notify(`Switched admin session to ${next.name} (${next.role}).`, 'info');
  };

  const saveProduct = (product: Product, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      products: isNew
        ? [product, ...prev.products]
        : prev.products.map((p) => (p.id === product.id ? product : p)),
      auditLogs: appendAudit(
        prev,
        'Products',
        isNew ? 'Created Product' : 'Updated Product',
        `${product.sku} — ${product.name} (${product.status})`
      ),
    }));
    notify(isNew ? `Product "${product.name}" published.` : `Product "${product.name}" updated.`);
  };

  const deleteProduct = (productId: string) => {
    const target = state.products.find((p) => p.id === productId);
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      auditLogs: appendAudit(
        prev,
        'Products',
        'Deleted Product',
        target ? `${target.sku} — ${target.name}` : productId
      ),
    }));
    notify('Product removed from catalogue.', 'info');
  };

  const saveCategory = (category: Category, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      categories: isNew
        ? [...prev.categories, category]
        : prev.categories.map((c) => (c.id === category.id ? category : c)),
      auditLogs: appendAudit(
        prev,
        'Categories',
        isNew ? 'Created Category' : 'Updated Category',
        category.name
      ),
    }));
    notify(isNew ? `Category "${category.name}" created.` : `Category "${category.name}" updated.`);
  };

  const deleteCategory = (categoryId: string) => {
    const target = state.categories.find((c) => c.id === categoryId);
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
      auditLogs: appendAudit(prev, 'Categories', 'Deleted Category', target?.name || categoryId),
    }));
    notify('Category deleted.', 'info');
  };

  const recordStockMovement = (payload: {
    productId: string;
    type: 'Purchase In' | 'Adjustment' | 'Damaged';
    quantityChange: number;
    reference: string;
    supplier?: string;
    notes: string;
  }) => {
    const target = state.products.find((p) => p.id === payload.productId);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + payload.quantityChange);
    const today = new Date().toISOString().slice(0, 10);
    const txn: InventoryTransaction = {
      id: `TXN-${Date.now().toString().slice(-5)}`,
      productId: target.id,
      productName: target.name,
      sku: target.sku,
      type: payload.type,
      quantityChange: payload.quantityChange,
      balanceAfter: nextStock,
      reference: payload.reference || 'MANUAL-ADJ',
      supplier: payload.supplier,
      staff: currentAdmin.name,
      date: today,
      notes: payload.notes,
    };

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === target.id
          ? {
              ...p,
              stock: nextStock,
              damagedStock:
                payload.type === 'Damaged'
                  ? p.damagedStock + Math.abs(payload.quantityChange)
                  : p.damagedStock,
              status: nextStock === 0 ? 'Out of Stock' : p.status === 'Out of Stock' ? 'Active' : p.status,
            }
          : p
      ),
      inventoryTxns: [txn, ...prev.inventoryTxns],
      auditLogs: appendAudit(
        prev,
        'Inventory',
        payload.type,
        `${target.sku}: ${payload.quantityChange > 0 ? '+' : ''}${payload.quantityChange} units (Balance: ${nextStock})`
      ),
    }));
    notify(`Inventory updated for ${target.name} (New stock: ${nextStock}).`);
  };

  const updateOrderStatus = (payload: {
    orderId: string;
    status: OrderStatus;
    courierPartner?: string;
    trackingNumber?: string;
    expectedDeliveryDate?: string;
    note?: string;
  }) => {
    const target = state.orders.find((o) => o.id === payload.orderId);
    if (!target) return;
    const today = new Date().toISOString().slice(0, 10);
    const shouldRestoreStock =
      payload.status === 'Cancelled' && target.orderStatus !== 'Cancelled';

    setState((prev) => {
      const nextProducts = shouldRestoreStock
        ? prev.products.map((prod) => {
            const line = target.items.find((i) => i.productId === prod.id);
            if (!line) return prod;
            return {
              ...prod,
              stock: prod.stock + line.quantity,
              reservedStock: Math.max(0, prod.reservedStock - line.quantity),
              status: prod.status === 'Out of Stock' ? 'Active' : prod.status,
            };
          })
        : prev.products;

      return {
        ...prev,
        products: nextProducts,
        orders: prev.orders.map((o) =>
          o.id === payload.orderId
            ? {
                ...o,
                orderStatus: payload.status,
                courierPartner: payload.courierPartner ?? o.courierPartner,
                trackingNumber: payload.trackingNumber ?? o.trackingNumber,
                expectedDeliveryDate: payload.expectedDeliveryDate ?? o.expectedDeliveryDate,
                trackingTimeline: [
                  ...o.trackingTimeline,
                  {
                    status: payload.status,
                    date: today,
                    note:
                      payload.note ||
                      `Status updated to ${payload.status} by ${currentAdmin.name}.`,
                  },
                ],
              }
            : o
        ),
        auditLogs: appendAudit(
          prev,
          'Orders',
          `Order ${payload.status}`,
          `${payload.orderId}${payload.trackingNumber ? ` · AWB: ${payload.trackingNumber}` : ''}`
        ),
      };
    });
    notify(`Order ${payload.orderId} updated to ${payload.status}.`);
  };

  const markCodPaymentCollected = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    if (!target || target.paymentMethod !== 'Cash on Delivery') return;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: 'Paid',
              transactionId: `COD-COLL-${orderId.slice(-5)}`,
            }
          : o
      ),
      auditLogs: appendAudit(
        prev,
        'Payments',
        'COD Collection Verified',
        `Recorded cash collection for ${orderId} (${target.finalAmount} INR).`
      ),
    }));
    notify(`COD payment marked as collected for ${orderId}.`);
  };

  const processOrderRefund = (orderId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: 'Refunded',
              paymentStatus: 'Refunded',
              trackingTimeline: [
                ...o.trackingTimeline,
                {
                  status: 'Refunded',
                  date: today,
                  note: `Refund reconciled with ${o.paymentGateway} by ${currentAdmin.name}.`,
                },
              ],
            }
          : o
      ),
      auditLogs: appendAudit(prev, 'Payments', 'Processed Refund', `Reconciled refund for ${orderId}.`),
    }));
    notify(`Refund processed for ${orderId}.`);
  };

  const updateEnquiryRecord = (payload: {
    enquiryId: string;
    status?: EnquiryStatus;
    assignedStaff?: string;
    estimatedCost?: number;
    followUp?: Omit<EnquiryFollowUp, 'id' | 'date'>;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => {
        if (e.id !== payload.enquiryId) return e;
        const nextStatus = payload.status ?? e.status;
        const newFollowUp: EnquiryFollowUp | null = payload.followUp
          ? {
              ...payload.followUp,
              id: `fu-${Date.now().toString().slice(-5)}`,
              date: today,
            }
          : null;
        return {
          ...e,
          status: nextStatus,
          assignedStaff: payload.assignedStaff ?? e.assignedStaff,
          estimatedCost: payload.estimatedCost ?? e.estimatedCost,
          followUps: newFollowUp ? [newFollowUp, ...e.followUps] : e.followUps,
        };
      }),
      auditLogs: appendAudit(
        prev,
        'EV Enquiries',
        'Updated Enquiry',
        `${payload.enquiryId}${payload.status ? ` → ${payload.status}` : ''}`
      ),
    }));
    notify(`Enquiry ${payload.enquiryId} updated.`);
  };

  const saveEnquiryQuotation = (
    enquiryId: string,
    quotation: Omit<EnquiryQuotation, 'id' | 'createdAt'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: EnquiryQuotation = {
      ...quotation,
      id: `QT-${enquiryId.slice(-4)}`,
      createdAt: today,
    };
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiryId
          ? {
              ...e,
              quotation: created,
              estimatedCost: created.totalEstimatedCost,
              status: created.sentToCustomer ? 'Quotation Sent' : 'Quotation Prepared',
            }
          : e
      ),
      auditLogs: appendAudit(
        prev,
        'EV Enquiries',
        created.sentToCustomer ? 'Sent Commercial Quotation' : 'Prepared Quotation',
        `${enquiryId} — ₹${created.totalEstimatedCost.toLocaleString('en-IN')}`
      ),
    }));
    notify(
      created.sentToCustomer
        ? `Quotation sent to customer for ${enquiryId}.`
        : `Quotation saved for ${enquiryId}.`
    );
  };

  const updateCmsContent = (cms: WebsiteContent) => {
    setState((prev) => ({
      ...prev,
      cms,
      auditLogs: appendAudit(prev, 'CMS', 'Updated Website Content', 'Published storefront CMS changes.'),
    }));
    notify('Website content saved and live on Customer Storefront.');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(CMS_SEED_VERSION_KEY, CMS_SEED_VERSION);
    setState(DEFAULT_STATE);
    notify('Demo data reset to clean initial state.', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        portal,
        setPortal,
        customerView,
        setCustomerView,
        adminView,
        setAdminView,
        selectedProductId,
        openProductDetail,
        lastOrderId,
        catalogCategoryFilter,
        setCatalogCategoryFilter,
        globalSearch,
        setGlobalSearch,
        navigateToCatalogWithCategory,
        navigateToCatalogWithSearch,
        categories: state.categories,
        products: state.products,
        customers: state.customers,
        orders: state.orders,
        enquiries: state.enquiries,
        productEnquiries: state.productEnquiries,
        jobVacancies: state.jobVacancies,
        careerApplications: state.careerApplications,
        inventoryTxns: state.inventoryTxns,
        coupons: state.coupons,
        cms: state.cms,
        auditLogs: state.auditLogs,
        cart: state.cart,
        currentCustomer,
        admins: SEED_ADMINS,
        currentAdmin,
        toasts,
        notify,
        dismissToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        addCustomerAddress,
        deleteCustomerAddress,
        updateCustomerProfile,
        placeOrder,
        cancelCustomerOrder,
        requestOrderReturn,
        submitProductReview,
        submitEvEnquiry,
        submitProductOrContactEnquiry,
        submitCareerApplication,
        updateCareerApplication,
        deleteCareerApplication,
        saveJobVacancy,
        deleteJobVacancy,
        switchAdminRole,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        recordStockMovement,
        updateOrderStatus,
        markCodPaymentCollected,
        processOrderRefund,
        updateEnquiryRecord,
        saveEnquiryQuotation,
        updateCmsContent,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
