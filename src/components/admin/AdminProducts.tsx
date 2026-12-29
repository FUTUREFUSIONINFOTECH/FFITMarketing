import React, { useState } from 'react';
import { Edit2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MEDIA_ASSETS, MediaKey } from '../../data/media';
import { Category, Product, ProductStatus } from '../../types';
import { formatINR } from '../../utils/format';
import { MediaImage } from '../MediaImage';

export const AdminProducts: React.FC<{ mode: 'products' | 'categories' }> = ({ mode }) => {
  const { products, categories, saveProduct, deleteProduct, saveCategory, deleteCategory } =
    useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);
  const [subcatInput, setSubcatInput] = useState('');

  if (mode === 'categories') {
    const openCreateCategory = () => {
      setIsNewCat(true);
      setSubcatInput('AC Stations, DC Stations');
      setEditingCat({
        id: `cat-${Date.now().toString().slice(-5)}`,
        name: '',
        slug: '',
        description: '',
        imageKey: 'acWallbox',
        displayOrder: categories.length + 1,
        active: true,
        subcategories: [],
      });
    };

    const openEditCategory = (cat: Category) => {
      setIsNewCat(false);
      setSubcatInput(cat.subcategories.join(', '));
      setEditingCat({ ...cat });
    };

    const handleSaveCat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingCat || !editingCat.name.trim()) return;
      const slug =
        editingCat.slug.trim() ||
        editingCat.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      saveCategory(
        {
          ...editingCat,
          slug,
          subcategories: subcatInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        isNewCat
      );
      setEditingCat(null);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Category &amp; Subcategory Management</h2>
            <p className="text-xs text-slate-500">
              Create unlimited product categories and subcategories reflected live on the Customer Storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateCategory}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="ff-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="ff-table-head text-left">
                <th className="py-3 px-4 font-semibold">Order</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Subcategories</th>
                <th className="py-3 px-4 font-semibold text-right">Products</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {categories
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                        #{cat.displayOrder}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded overflow-hidden bg-slate-100 shrink-0">
                            <MediaImage src={cat.imageKey} alt={cat.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{cat.name}</p>
                            <p className="text-slate-500 line-clamp-1">{cat.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs">
                        {cat.subcategories.join(' · ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {count}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            cat.active
                              ? 'text-emerald-700 font-semibold'
                              : 'text-slate-500 font-medium'
                          }
                        >
                          {cat.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          className="text-[#1543a8] hover:text-[#0c2c6b] font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {editingCat && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveCat}
              className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  {isNewCat ? 'Create Category' : 'Edit Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editingCat.name}
                    onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={editingCat.displayOrder}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, displayOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Cover Image</label>
                  <select
                    value={editingCat.imageKey}
                    onChange={(e) => setEditingCat({ ...editingCat, imageKey: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {(Object.keys(MEDIA_ASSETS) as MediaKey[]).map((k) => (
                      <option key={k} value={k}>
                        {MEDIA_ASSETS[k].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingCat.description}
                    onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Subcategories (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={subcatInput}
                    onChange={(e) => setSubcatInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <label className="col-span-2 flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingCat.active}
                    onChange={(e) => setEditingCat({ ...editingCat, active: e.target.checked })}
                    className="accent-[#1543a8]"
                  />
                  <span>Active on Customer Website</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Products CRUD Mode
  const openNewProduct = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: `prod-${Date.now().toString().slice(-5)}`,
      sku: `FFM-NEW-${Date.now().toString().slice(-3)}`,
      barcode: `89045612${Date.now().toString().slice(-5)}`,
      name: '',
      brand: 'FutureFusion VoltCore',
      modelNumber: '',
      categoryId: categories[0]?.id || 'cat-ac-chargers',
      subcategory: categories[0]?.subcategories[0] || '7 kW AC Chargers',
      shortDescription: '',
      description: '',
      mrp: 45000,
      sellingPrice: 36500,
      gstRate: 18,
      stock: 25,
      openingStock: 25,
      reservedStock: 0,
      damagedStock: 0,
      returnedStock: 0,
      minStockLevel: 5,
      supplierName: 'FutureFusion Power Engineering',
      featured: false,
      status: 'Active',
      imageKey: 'acWallbox',
      galleryKeys: ['acWallbox', 'distributionPanel'],
      rating: 4.8,
      reviewCount: 0,
      deliveryEstimate: 'Dispatches in 24–48 hrs · Delivery in 3–5 business days',
      createdAt: new Date().toISOString().slice(0, 10),
      specs: {
        chargerCapacity: '7.4 kW',
        chargerType: 'AC',
        connectorType: 'IEC 62196-2 Type-2',
        inputVoltage: '230V AC Single Phase',
        outputVoltage: '230V AC 32A',
        outputPower: '7.4 kW',
        protectionRating: 'IP65 / IK10',
        compatibility: 'All Indian Type-2 EVs',
        installationRequirements: '40A MCB + Dedicated Earthing',
        warranty: '3 Years Warranty',
        packageContents: ['Charger Unit', 'Mounting Plate', 'User Manual'],
      },
      reviews: [],
    });
  };

  const filteredProducts = products.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${p.name} ${p.sku} ${p.brand} ${p.modelNumber}`.toLowerCase().includes(q);
    }
    return true;
  });

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;
    saveProduct(
      {
        ...editingProduct,
        galleryKeys: [editingProduct.imageKey, 'distributionPanel'],
      },
      isNewProduct
    );
    setEditingProduct(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Product Catalogue ({products.length})</h2>
          <p className="text-xs text-slate-500">
            Only Active products are shown on the Customer Website. Pricing, GST, and stock sync live.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by product name, SKU, model..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
          {(['all', 'Active', 'Draft', 'Inactive', 'Out of Stock'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table */}
      <div className="ff-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="ff-table-head text-left">
              <th className="py-3 px-4 font-semibold">Product &amp; SKU</th>
              <th className="py-3 px-4 font-semibold">Category / Capacity</th>
              <th className="py-3 px-4 font-semibold text-right">MRP / Price</th>
              <th className="py-3 px-4 font-semibold text-right">Stock</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredProducts.map((p) => {
              const catName = categories.find((c) => c.id === p.categoryId)?.name || 'Uncategorized';
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded overflow-hidden bg-slate-100 shrink-0">
                        <MediaImage src={p.imageKey} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span className="truncate max-w-[240px]">{p.name}</span>
                          {p.featured && (
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                          )}
                        </p>
                        <p className="font-mono text-slate-500">
                          {p.sku} · {p.modelNumber}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    <p>{catName}</p>
                    <p className="text-slate-400">
                      {p.specs.chargerCapacity} · {p.specs.chargerType}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <p className="font-semibold text-slate-900">{formatINR(p.sellingPrice)}</p>
                    <p className="text-slate-400 line-through">{formatINR(p.mrp)}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <span
                      className={`font-semibold ${
                        p.stock <= p.minStockLevel ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        p.status === 'Active'
                          ? 'text-emerald-700'
                          : p.status === 'Out of Stock'
                          ? 'text-rose-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewProduct(false);
                        setEditingProduct({ ...p, specs: { ...p.specs } });
                      }}
                      className="inline-flex items-center gap-1 text-[#1543a8] hover:text-[#0c2c6b] font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 shadow-xl my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {isNewProduct ? 'Add New EV Product' : `Edit ${editingProduct.sku}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Brand</label>
                <input
                  type="text"
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Model Number</label>
                <input
                  type="text"
                  value={editingProduct.modelNumber}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, modelNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">SKU *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Category</label>
                <select
                  value={editingProduct.categoryId}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">MRP (INR)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.mrp}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, mrp: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Selling Price (INR)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.sellingPrice}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sellingPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Status</label>
                <select
                  value={editingProduct.status}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      status: e.target.value as ProductStatus,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Charger Capacity</label>
                <input
                  type="text"
                  value={editingProduct.specs.chargerCapacity}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      specs: { ...editingProduct.specs, chargerCapacity: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Product Studio Image</label>
                <select
                  value={editingProduct.imageKey}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, imageKey: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {(Object.keys(MEDIA_ASSETS) as MediaKey[]).map((k) => (
                    <option key={k} value={k}>
                      {MEDIA_ASSETS[k].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Short Description</label>
                <input
                  type="text"
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <label className="sm:col-span-2 flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={editingProduct.featured}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, featured: e.target.checked })
                  }
                  className="accent-[#1543a8]"
                />
                <span>Mark as Featured Product on Homepage</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
