import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Search,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MediaImage } from '../MediaImage';
import { ProductCard } from '../ProductCard';

export const HomePage: React.FC = () => {
  const {
    cms,
    categories,
    products,
    setCustomerView,
    navigateToCatalogWithCategory,
    navigateToCatalogWithSearch,
  } = useStore();
  const [heroSearch, setHeroSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<string | null>(cms.faqs[0]?.id ?? null);

  const activeProducts = products.filter((p) => p.status === 'Active');
  const featuredProducts = activeProducts.filter((p) => p.featured).slice(0, 6);
  const activeCategories = categories
    .filter((c) => c.active)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToCatalogWithSearch(heroSearch);
  };

  const scrollTop = () => {
    const vp = document.getElementById('monitor-screen-viewport');
    vp?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      {/* Slim corporate announcement line */}
      {cms.showPromoBanner && cms.promoBanner && (
        <div className="bg-[#f1f6fc] border-b border-slate-200/80 text-[#0c2c6b] text-xs py-2 px-4 text-center font-medium">
          {cms.promoBanner}
        </div>
      )}

      {/* 1. Executive Storefront Hero */}
      <section className="border-b border-slate-200/90 bg-gradient-to-b from-[#f8fafc] via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1543a8]">
                FutureFusion Marketing · EV Infrastructure &amp; Store
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.95rem] font-extrabold text-slate-900 leading-[1.09] tracking-tight">
                {cms.heroTitle}
              </h1>

              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {cms.heroSubtitle}
              </p>

              {/* Elevated Inline Search */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 max-w-lg bg-white border border-slate-300/90 rounded-xl p-1.5 shadow-[0_6px_20px_-10px_rgba(12,44,107,0.18)] focus-within:border-[#1543a8] transition-colors"
              >
                <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search 7.4 kW wallbox, 60 kW DC charger, Type-2 cable..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search
                </button>
              </form>

              {/* Primary + Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigateToCatalogWithCategory('all')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold ff-brand-gradient text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer shadow-sm"
                >
                  <span>Browse EV Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerView('ev-stations');
                    scrollTop();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0c2c6b] bg-white border border-slate-300 rounded-xl hover:border-[#1543a8] hover:bg-[#f1f6fc] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Install an EV Station</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/11] rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-[0_24px_50px_-24px_rgba(12,44,107,0.35)]">
                <MediaImage
                  src="heroEvHub"
                  alt="FutureFusion Marketing commercial EV fast charging station hub"
                  fallbackTitle="FutureFusion EV Charging Hub"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Proof Bar */}
          <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-2xl font-bold text-[#0c2c6b] font-mono tabular-nums">
                3.3 – 360 kW
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Home AC Wallboxes to Highway DC Towers
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0c2c6b] font-mono tabular-nums">
                ARAI &amp; OCPP
              </p>
              <p className="text-xs text-slate-500 mt-1">
                IEC 62196 Type-2 &amp; CCS2 Compliant Hardware
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0c2c6b] font-mono tabular-nums">
                28 States
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Insured Pan-India Delivery &amp; Site Support
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0c2c6b] font-mono tabular-nums">
                UPI &amp; COD
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Verified Online Payments &amp; GST Invoicing
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488] mb-1.5">
              Catalogue
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Product Categories
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore residential chargers, commercial DC infrastructure, cables, and switchgear.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateToCatalogWithCategory('all')}
            className="text-sm font-semibold text-[#1543a8] hover:text-[#0d9488] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <span>View all {activeProducts.length} products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {activeCategories.map((cat) => {
            const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateToCatalogWithCategory(cat.id)}
                className="group text-left bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-[#0284c7]/60 hover:shadow-[0_14px_30px_-16px_rgba(12,44,107,0.2)] transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden w-full border-b border-slate-100">
                  <MediaImage
                    src={cat.imageKey}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1543a8] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-3 pt-2.5 border-t border-slate-100">
                    {count} {count === 1 ? 'product' : 'products'} · {cat.subcategories.length} ranges
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured EV Chargers & Equipment */}
      <section className="bg-[#f4f7fa] border-y border-slate-200/90 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1543a8] mb-1.5">
                Featured Storefront
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Featured EV Chargers &amp; Equipment
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Ready-to-ship chargers, Type-2 cables, and pre-wired protection panels with GST invoices.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToCatalogWithCategory('all')}
              className="text-sm font-semibold text-[#1543a8] hover:text-[#0d9488] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Open Full Store</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Dark Navy Commercial EV Station Feature Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-[#0a1d42] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_24px_54px_-24px_rgba(10,29,66,0.45)]">
          <div className="lg:col-span-7 p-8 sm:p-12 space-y-6 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">
              EV Charging Station Partnership · Own, Rented &amp; Leased Sites
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Start Your Own Commercial EV Charging Station
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-2xl">
              Whether you own a highway plaza, petrol pump, apartment complex, hotel, shopping
              complex, or leased commercial land, FutureFusion Marketing manages feasibility
              surveys, switchgear, AC/DC charger supply, civil plinths, and commissioning.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <Zap className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>AC &amp; DC Turnkey Hardware</span>
                </div>
                <p className="text-xs text-slate-300/85 leading-relaxed">
                  From 7.4 kW workplace wallboxes to 120 kW dual-gun highway fast chargers.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <Wrench className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Electrical &amp; Civil Readiness</span>
                </div>
                <p className="text-xs text-slate-300/85 leading-relaxed">
                  Load calculation, Type-B RCCB panels, earthing pits, and CEIG compliance checklists.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Transparent Investment Estimator</span>
                </div>
                <p className="text-xs text-slate-300/85 leading-relaxed">
                  Calculate indicative equipment, wiring, civil, and GST costs before site visit.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dedicated Account &amp; AMC Support</span>
                </div>
                <p className="text-xs text-slate-300/85 leading-relaxed">
                  Every enquiry receives a dedicated EV consultant, formal quotation, and SLA care.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <button
                type="button"
                onClick={() => {
                  setCustomerView('ev-stations');
                  scrollTop();
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-white text-[#0a1d42] rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span>Open Investment Calculator &amp; Apply</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomerView('contact');
                  scrollTop();
                }}
                className="text-sm font-semibold text-emerald-300 hover:text-white cursor-pointer transition-colors"
              >
                Speak with Infrastructure Sales
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[280px] relative bg-slate-900">
            <MediaImage
              src="dcFastStation"
              alt="60 kW Commercial DC Fast Charging Station"
              fallbackTitle="60 kW Commercial DC Station"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. Customer Proof & FAQ */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488] mb-1.5">
              Client Deployments
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-7">
              Deployed Across Homes, Apartments &amp; Highways
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cms.testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-6 rounded-2xl border border-slate-200/90 bg-[#f8fafc] flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                    <p className="text-xs font-semibold text-[#059669]">{t.outcome}</p>
                  </div>
                  <div className="pt-3.5 border-t border-slate-200/80">
                    <p className="text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.role}, {t.organization} · {t.city}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-6">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {cms.faqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div key={faq.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-slate-900">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#1543a8]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
