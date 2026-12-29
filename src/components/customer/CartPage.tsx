import React from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/format';
import { MediaImage } from '../MediaImage';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    updateCartQuantity,
    removeFromCart,
    setCustomerView,
    openProductDetail,
    navigateToCatalogWithCategory,
  } = useStore();

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: (typeof products)[number] } => Boolean(x));

  const productTotal = items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
  const mrpTotal = items.reduce((sum, i) => sum + i.product.mrp * i.quantity, 0);
  const savings = Math.max(0, mrpTotal - productTotal);
  const shipping = productTotal === 0 || productTotal >= 15000 ? 0 : 350;
  const freeShipRemaining = Math.max(0, 15000 - productTotal);
  const gstIncluded = Math.round(productTotal - productTotal / 1.18);
  const payable = productTotal + shipping;

  const scrollTop = () => {
    const vp = document.getElementById('monitor-screen-viewport');
    vp?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#f7f9fc] min-h-full py-20 px-4 sm:px-6">
        <div className="max-w-xl mx-auto ff-card p-12 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#f0f7ff] border border-[#0284c7]/20 flex items-center justify-center text-[#1543a8]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Your shopping cart is empty</h1>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Browse our certified AC wallboxes, DC fast chargers, Type-2 cables, solar canopies, and
            protection panels to get started.
          </p>
          <button
            type="button"
            onClick={() => navigateToCatalogWithCategory('all')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold ff-brand-gradient text-white rounded-xl hover:opacity-95 cursor-pointer shadow-sm"
          >
            <span>Explore EV Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f9fc] min-h-full">
      <div className="bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488]">
              Order Review
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Shopping Cart</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-mono tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)} item(s) ready for pan-India dispatch
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateToCatalogWithCategory('all')}
            className="text-sm font-semibold text-[#1543a8] hover:text-[#0d9488] cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Free shipping cue */}
          <div className="px-4 py-3 rounded-xl bg-white border border-slate-200/90 flex items-center gap-2.5 text-xs">
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${shipping === 0 ? 'text-[#059669]' : 'text-[#0284c7]'}`} />
            {shipping === 0 ? (
              <span className="text-slate-700 font-medium">
                Your order qualifies for <strong className="text-[#059669]">FREE insured pan-India shipping</strong>.
              </span>
            ) : (
              <span className="text-slate-600">
                Add <strong className="font-mono text-slate-900">{formatINR(freeShipRemaining)}</strong> more to unlock FREE insured shipping.
              </span>
            )}
          </div>

          <div className="ff-card divide-y divide-slate-100 overflow-hidden">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                <div
                  onClick={() => openProductDetail(product.id)}
                  className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0 cursor-pointer"
                >
                  <MediaImage
                    src={product.imageKey}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#1543a8]">
                        {product.brand} · {product.specs.chargerCapacity} ·{' '}
                        <span className="font-mono text-slate-400">{product.sku}</span>
                      </p>
                      <h2
                        onClick={() => openProductDetail(product.id)}
                        className="text-base font-bold text-slate-900 hover:text-[#1543a8] cursor-pointer mt-0.5 leading-snug"
                      >
                        {product.name}
                      </h2>
                      <p className="text-xs text-[#059669] mt-1 font-semibold">
                        In stock ({product.stock} available)
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-bold text-slate-900 font-mono tabular-nums">
                        {formatINR(product.sellingPrice * quantity)}
                      </p>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {formatINR(product.sellingPrice)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-slate-200 bg-slate-50 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        className="p-2 text-slate-600 hover:text-[#0c2c6b] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-xs font-mono tabular-nums font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        className="p-2 text-slate-600 hover:text-[#0c2c6b] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 ff-card overflow-hidden lg:sticky lg:top-[128px]">
          <div className="h-1 ff-brand-accent-line" />
          <div className="p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              Price Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>MRP Total</span>
                <span className="font-mono tabular-nums">{formatINR(mrpTotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-[#059669] font-semibold">
                  <span>Catalogue Discount</span>
                  <span className="font-mono tabular-nums">−{formatINR(savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Included GST (18%)</span>
                <span className="font-mono tabular-nums">{formatINR(gstIncluded)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-mono tabular-nums font-medium text-[#059669]">
                  {shipping === 0 ? 'Free' : formatINR(shipping)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900">Final Payable Amount</span>
              <span className="text-2xl font-bold text-[#0c2c6b] font-mono tabular-nums">
                {formatINR(payable)}
              </span>
            </div>

            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
              Use promo codes <span className="font-mono font-semibold text-slate-800">EVSTART500</span> or{' '}
              <span className="font-mono font-semibold text-slate-800">FFM10</span> at checkout.
            </p>

            <button
              type="button"
              onClick={() => {
                setCustomerView('checkout');
                scrollTop();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-semibold ff-brand-gradient text-white rounded-xl hover:opacity-95 shadow-sm cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
