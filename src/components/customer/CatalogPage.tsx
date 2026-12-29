import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../ProductCard';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

export const CatalogPage: React.FC = () => {
  const {
    categories,
    products,
    catalogCategoryFilter,
    setCatalogCategoryFilter,
    globalSearch,
    setGlobalSearch,
  } = useStore();

  const [subcategory, setSubcategory] = useState<string>('all');
  const [chargerType, setChargerType] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'Active' || p.status === 'Out of Stock'),
    [products]
  );

  const selectedCategory = categories.find((c) => c.id === catalogCategoryFilter);

  const allBrands = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.brand))).sort(),
    [activeProducts]
  );

  const filtered = useMemo(() => {
    let list = activeProducts.filter((p) => {
      if (catalogCategoryFilter !== 'all' && p.categoryId !== catalogCategoryFilter) return false;
      if (subcategory !== 'all' && p.subcategory !== subcategory) return false;
      if (chargerType !== 'all' && p.specs.chargerType !== chargerType) return false;
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
      if (inStockOnly && (p.stock <= 0 || p.status === 'Out of Stock')) return false;

      if (priceRange === 'under-25k' && p.sellingPrice >= 25000) return false;
      if (priceRange === '25k-1l' && (p.sellingPrice < 25000 || p.sellingPrice > 100000))
        return false;
      if (priceRange === '1l-10l' && (p.sellingPrice <= 100000 || p.sellingPrice > 1000000))
        return false;
      if (priceRange === 'above-10l' && p.sellingPrice <= 1000000) return false;

      if (globalSearch.trim()) {
        const q = globalSearch.toLowerCase();
        const hay = `${p.name} ${p.brand} ${p.modelNumber} ${p.sku} ${p.subcategory} ${p.specs.chargerCapacity} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    if (sortBy === 'newest') list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'popular') list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);

    return list;
  }, [
    activeProducts,
    catalogCategoryFilter,
    subcategory,
    chargerType,
    brandFilter,
    priceRange,
    inStockOnly,
    globalSearch,
    sortBy,
  ]);

  const resetFilters = () => {
    setCatalogCategoryFilter('all');
    setSubcategory('all');
    setChargerType('all');
    setBrandFilter('all');
    setPriceRange('all');
    setInStockOnly(false);
    setGlobalSearch('');
    setSortBy('popular');
  };

  return (
    <div className="bg-[#f7f9fc] min-h-full">
      {/* Executive Catalogue Header Band */}
      <div className="bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-5 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Home <span className="mx-1 text-slate-300">/</span> EV Catalogue
                {selectedCategory ? (
                  <>
                    <span className="mx-1 text-slate-300">/</span>
                    <span className="text-[#1543a8]">{selectedCategory.name}</span>
                  </>
                ) : null}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
                {selectedCategory ? selectedCategory.name : 'All EV Chargers & Equipment'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-mono tabular-nums">
                Showing {filtered.length} of {activeProducts.length} products · GST Inclusive INR Pricing
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search model, kW, SKU..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Clean Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setCatalogCategoryFilter('all');
                setSubcategory('all');
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                catalogCategoryFilter === 'all'
                  ? 'bg-[#0c2c6b] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              All Categories
            </button>
            {categories
              .filter((c) => c.active)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCatalogCategoryFilter(cat.id);
                    setSubcategory('all');
                  }}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogCategoryFilter === cat.id
                      ? 'bg-[#0c2c6b] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Elevated Sticky Filter Card */}
          <aside className="lg:col-span-3 ff-card p-5 space-y-6 lg:sticky lg:top-[128px]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-[#1543a8]" />
                Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {selectedCategory && selectedCategory.subcategories.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">Subcategory</label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                >
                  <option value="all">All Subcategories</option>
                  {selectedCategory.subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Hardware Type</label>
              <div className="grid grid-cols-2 gap-1.5">
                {['all', 'AC', 'DC', 'Accessory', 'Installation'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setChargerType(t)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      chargerType === t
                        ? 'bg-[#f0f7ff] border-[#1543a8] text-[#0c2c6b] font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t === 'all' ? 'All Types' : t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Price Range (INR)</label>
              <div className="space-y-2 text-xs text-slate-700">
                {[
                  { value: 'all', label: 'Any Price' },
                  { value: 'under-25k', label: 'Under ₹25,000' },
                  { value: '25k-1l', label: '₹25,000 – ₹1,00,000' },
                  { value: '1l-10l', label: '₹1,00,000 – ₹10,00,000' },
                  { value: 'above-10l', label: 'Above ₹10,00,000' },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer hover:text-slate-900">
                    <input
                      type="radio"
                      name="priceRange"
                      checked={priceRange === opt.value}
                      onChange={() => setPriceRange(opt.value)}
                      className="accent-[#1543a8]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Brand</label>
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
              >
                <option value="all">All Brands</option>
                {allBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer pt-3 border-t border-slate-100">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#1543a8] w-4 h-4 rounded"
              />
              <span>In Stock Only</span>
            </label>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="ff-card p-14 text-center space-y-3">
                <p className="text-lg font-bold text-slate-900">No matching EV products found</p>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Try adjusting your capacity, price range, or search keyword to explore our catalogue.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 px-5 py-2.5 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
