import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/media';
import { CustomerView } from '../types';

export const CustomerHeader: React.FC = () => {
  const { customerView, setCustomerView, setCatalogCategoryFilter, cart } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems: { label: string; view: CustomerView; resetCat?: boolean }[] = [
    { label: 'Home', view: 'home' },
    { label: 'Products', view: 'products', resetCat: true },
    { label: 'EV Stations', view: 'ev-stations' },
    { label: 'My Account', view: 'account' },
    { label: 'Contact', view: 'contact' },
  ];

  const handleNav = (view: CustomerView, resetCat?: boolean) => {
    if (resetCat) setCatalogCategoryFilter('all');
    setCustomerView(view);
    setMobileOpen(false);
    const vp = document.getElementById('monitor-screen-viewport');
    vp?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-10 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1543a8] rounded cursor-pointer"
          aria-label="FutureFusion Marketing Home"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="FutureFusion Marketing"
            referrerPolicy="no-referrer"
            className="h-11 sm:h-12 w-auto object-contain"
          />
        </button>

        {/* Primary Navigation */}
        <nav
          className="hidden md:flex items-center gap-8 text-[14px] font-medium text-slate-600"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active =
              customerView === item.view ||
              (item.view === 'products' && customerView === 'product-detail');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view, item.resetCat)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0c2c6b] font-semibold'
                    : 'text-slate-600 hover:text-[#1543a8]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[20px] h-[2.5px] rounded-t ff-brand-accent-line" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('cart')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white bg-[#0c2c6b] hover:bg-[#1543a8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Cart</span>
            <span className="font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/15 text-[11px] leading-none">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 text-slate-700 hover:text-[#0c2c6b] rounded-lg border border-slate-200 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const active = customerView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view, item.resetCat)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-[#f0f7ff] text-[#0c2c6b] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
