import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { PortalSwitchBar } from './components/PortalSwitchBar';
import { CustomerHeader } from './components/CustomerHeader';
import { CustomerFooter } from './components/CustomerFooter';
import { HomePage } from './components/customer/HomePage';
import { CatalogPage } from './components/customer/CatalogPage';
import { ProductDetailPage } from './components/customer/ProductDetailPage';
import { CartPage } from './components/customer/CartPage';
import { CheckoutPage } from './components/customer/CheckoutPage';
import { OrderConfirmationPage } from './components/customer/OrderConfirmationPage';
import { EvStationsPage } from './components/customer/EvStationsPage';
import { AccountPage } from './components/customer/AccountPage';
import { CareersPage } from './components/customer/CareersPage';
import { ContactPage } from './components/customer/ContactPage';
import { AdminLayout } from './components/admin/AdminLayout';

const AppShell: React.FC = () => {
  const { portal, customerView, adminView, toasts, dismissToast } = useStore();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [portal, customerView, adminView]);

  return (
    <>
      <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-clip">
        <PortalSwitchBar />

        {portal === 'customer' ? (
          <>
            <CustomerHeader />
            <main className="flex-1">
              {customerView === 'home' && <HomePage />}
              {customerView === 'products' && <CatalogPage />}
              {customerView === 'product-detail' && <ProductDetailPage />}
              {customerView === 'cart' && <CartPage />}
              {customerView === 'checkout' && <CheckoutPage />}
              {customerView === 'order-confirmation' && <OrderConfirmationPage />}
              {customerView === 'ev-stations' && <EvStationsPage />}
              {customerView === 'account' && <AccountPage />}
              {customerView === 'careers' && <CareersPage />}
              {customerView === 'contact' && <ContactPage />}
            </main>
            <CustomerFooter />
          </>
        ) : (
          <AdminLayout />
        )}
      </div>

      {/* Subtle Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="no-print fixed bottom-8 right-8 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-4rem)]"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-lg border shadow-lg text-xs font-medium flex items-center justify-between gap-3 ${
                t.tone === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : t.tone === 'info'
                  ? 'bg-[#0c2c6b] border-[#1543a8] text-white'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <span>{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

export default App;
