import React from 'react';
import { Globe, ShieldCheck, User, LogIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const PortalSwitchBar: React.FC = () => {
  const {
    portal,
    setPortal,
    currentCustomer,
    setCustomerView,
    currentAdmin,
    orders,
    enquiries,
    careerApplications,
  } = useStore();

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const newCareersCount = careerApplications.filter((a) => a.status === 'New').length;
  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === 'Order Placed' || o.orderStatus === 'Processing'
  ).length;
  const totalAdminAlertCount = newEnquiriesCount + newCareersCount + pendingOrdersCount;

  return (
    <div className="no-print ff-brand-bar text-white border-b border-white/10 text-xs shrink-0 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4">
        <div className="hidden sm:flex items-center gap-2 text-slate-300 truncate">
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-mono text-[11px] text-white/95 truncate">
            {portal === 'customer'
              ? 'https://futurefusioninfotech.com/'
              : 'admin.futurefusionmarketing.com'}
          </span>
          <span aria-hidden="true" className="text-white/25">|</span>
          <span className="truncate text-slate-300">
            {portal === 'customer'
              ? 'EV Commerce & Charging Stations'
              : `${currentAdmin.name} · ${currentAdmin.role}`}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
          <div
            className="flex items-center gap-0.5 p-0.5 bg-white/10 rounded-md ring-1 ring-white/10"
            role="tablist"
            aria-label="Switch application portal"
          >
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'customer'}
              onClick={() => setPortal('customer')}
              className={`px-3 py-1 rounded text-[11px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                portal === 'customer'
                  ? 'bg-white text-[#0a2254] font-semibold shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Customer Website
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'admin'}
              onClick={() => setPortal('admin')}
              className={`px-3 py-1 rounded text-[11px] font-medium transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                portal === 'admin'
                  ? 'bg-[#059669] text-white font-semibold shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span>Admin Website</span>
              {totalAdminAlertCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] opacity-90">
                  ({totalAdminAlertCount})
                </span>
              )}
            </button>
          </div>

          {portal === 'customer' && (
            <button
              type="button"
              onClick={() => {
                setCustomerView('account');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentCustomer ? (
                <>
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="max-w-[120px] truncate">{currentCustomer.fullName.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-sky-300" />
                  <span>Login</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
