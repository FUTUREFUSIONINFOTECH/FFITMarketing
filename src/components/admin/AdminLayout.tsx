import React, { useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Boxes,
  Briefcase,
  CreditCard,
  FileSpreadsheet,
  FolderTree,
  Globe,
  LayoutDashboard,
  Menu,
  Package,
  RotateCcw,
  ShoppingCart,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BRAND_LOGO_URL } from '../../data/media';
import { AdminView } from '../../types';
import { AdminDashboard } from './AdminDashboard';
import { AdminProducts } from './AdminProducts';
import { AdminInventory } from './AdminInventory';
import { AdminOrdersPayments } from './AdminOrdersPayments';
import { AdminEnquiries } from './AdminEnquiries';
import { AdminCareers } from './AdminCareers';
import { AdminSecondaryModules } from './AdminSecondaryModules';

interface NavGroup {
  groupLabel: string;
  items: { view: AdminView; label: string; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupLabel: 'Overview',
    items: [
      { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { view: 'enquiries', label: 'EV Station Enquiries', icon: <Zap className="w-4 h-4" /> },
      { view: 'careers', label: 'Careers & Resumes', icon: <Briefcase className="w-4 h-4" /> },
    ],
  },
  {
    groupLabel: 'Commerce',
    items: [
      { view: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
      { view: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
      { view: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    ],
  },
  {
    groupLabel: 'Orders & Billing',
    items: [
      { view: 'orders', label: 'Orders & Delivery', icon: <ShoppingCart className="w-4 h-4" /> },
      { view: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
      { view: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    ],
  },
  {
    groupLabel: 'System',
    items: [
      { view: 'reports', label: 'Reports & Audit', icon: <FileSpreadsheet className="w-4 h-4" /> },
      { view: 'cms', label: 'Website CMS', icon: <Globe className="w-4 h-4" /> },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export const AdminLayout: React.FC = () => {
  const {
    adminView,
    setAdminView,
    setPortal,
    admins,
    currentAdmin,
    switchAdminRole,
    enquiries,
    careerApplications,
    orders,
    products,
    resetDemoData,
  } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const newEnqCount = enquiries.filter((e) => e.status === 'New').length;
  const newCareersCount = careerApplications.filter((a) => a.status === 'New').length;
  const lowStockCount = products.filter((p) => p.stock <= p.minStockLevel).length;
  const placedOrdersCount = orders.filter((o) => o.orderStatus === 'Order Placed').length;

  const activeLabel = ALL_NAV_ITEMS.find((n) => n.view === adminView)?.label || 'Dashboard';
  const adminInitials = getInitials(currentAdmin.name);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#091a3a] text-slate-200">
      {/* Brand Lockup */}
      <div className="p-4 border-b border-white/10">
        <div className="bg-white rounded-xl px-3 py-2 shadow-sm">
          <img
            src={BRAND_LOGO_URL}
            alt="FutureFusion Marketing"
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain"
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-200/70">
          <span>Admin Console</span>
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Live
          </span>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto monitor-viewport" aria-label="Admin sections">
        {NAV_GROUPS.map((group) => (
          <div key={group.groupLabel} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400/80">
              {group.groupLabel}
            </p>
            {group.items.map((item) => {
              const active = adminView === item.view;
              let countHint: number | null = null;
              if (item.view === 'enquiries' && newEnqCount > 0) countHint = newEnqCount;
              if (item.view === 'careers' && newCareersCount > 0) countHint = newCareersCount;
              if (item.view === 'orders' && placedOrdersCount > 0) countHint = placedOrdersCount;
              if (item.view === 'inventory' && lowStockCount > 0) countHint = lowStockCount;

              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => {
                    setAdminView(item.view);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#1543a8]/70 to-[#0d9488]/30 text-white font-semibold border border-white/10 shadow-sm'
                      : 'text-slate-300/90 hover:bg-white/[0.07] hover:text-white border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span className={active ? 'text-emerald-300' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {countHint !== null && (
                    <span
                      className={`font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded-md leading-none ${
                        active
                          ? 'bg-emerald-400/20 text-emerald-200 font-bold'
                          : 'bg-white/10 text-sky-200 font-semibold'
                      }`}
                    >
                      {countHint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Signed-in Super Admin Profile & Role Switcher */}
      <div className="p-3 border-t border-white/10 bg-[#06122b] space-y-2.5">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-lg ff-brand-gradient text-white text-xs font-bold flex items-center justify-center shrink-0 ring-1 ring-white/20">
            {adminInitials}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-xs font-semibold text-white truncate">{currentAdmin.name}</p>
            <p className="text-[10px] text-emerald-300 truncate">{currentAdmin.role}</p>
          </div>
        </div>
        <select
          value={currentAdmin.id}
          onChange={(e) => switchAdminRole(e.target.value)}
          aria-label="Switch Admin Role"
          className="w-full px-2.5 py-1.5 text-[11px] border border-white/15 rounded-lg bg-[#0d224c] text-slate-100 focus:outline-none focus:border-emerald-400"
        >
          {admins.map((a) => (
            <option key={a.id} value={a.id} className="bg-[#091a3a] text-white">
              {a.role} — {a.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-h-0 bg-[#f3f6fa] flex">
      {/* Desktop Dark Navy Sidebar */}
      <aside className="hidden lg:block w-[252px] bg-[#091a3a] shrink-0 sticky top-10 self-start h-[calc(100vh-2.5rem)] border-r border-slate-200/40">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm lg:hidden flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#091a3a] h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2 border-b border-white/10">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close admin menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Content Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Crisp Enterprise Top Header */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-10 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-xs text-slate-500 truncate">
              <span className="p-1.5 rounded-lg bg-[#eef4fb] text-[#0c2c6b] shrink-0">
                <BarChart3 className="w-4 h-4" />
              </span>
              <span className="hidden sm:inline font-medium text-slate-400">
                {currentAdmin.role}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
              <span className="text-sm font-bold text-slate-900 truncate">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPortal('customer')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0c2c6b] border border-slate-200 bg-white rounded-lg hover:bg-[#f0f7ff] hover:border-[#1543a8]/40 whitespace-nowrap cursor-pointer"
            >
              <span>View Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 bg-slate-50 text-slate-700 rounded-lg hover:bg-white hover:border-slate-300 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
            <div className="hidden md:flex items-center gap-2 pl-2.5 ml-0.5 border-l border-slate-200">
              <div className="relative w-8 h-8 rounded-lg bg-[#0c2c6b] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {adminInitials}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {currentAdmin.name}
                </p>
                <p className="text-[10px] text-[#059669] font-medium whitespace-nowrap">
                  {currentAdmin.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {adminView === 'dashboard' && <AdminDashboard />}
          {adminView === 'products' && <AdminProducts mode="products" />}
          {adminView === 'categories' && <AdminProducts mode="categories" />}
          {adminView === 'inventory' && <AdminInventory />}
          {adminView === 'orders' && <AdminOrdersPayments mode="orders" />}
          {adminView === 'payments' && <AdminOrdersPayments mode="payments" />}
          {adminView === 'enquiries' && <AdminEnquiries />}
          {adminView === 'careers' && <AdminCareers />}
          {adminView === 'customers' && <AdminSecondaryModules mode="customers" />}
          {adminView === 'reports' && <AdminSecondaryModules mode="reports" />}
          {adminView === 'cms' && <AdminSecondaryModules mode="cms" />}
        </main>
      </div>
    </div>
  );
};
