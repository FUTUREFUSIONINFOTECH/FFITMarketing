import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountPercent } from '../utils/format';
import { MediaImage } from './MediaImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { openProductDetail, addToCart, currentCustomer, toggleWishlist, setCustomerView } =
    useStore();

  const discount = getDiscountPercent(product.mrp, product.sellingPrice);
  const inWishlist = currentCustomer?.wishlist.includes(product.id) ?? false;
  const outOfStock = product.stock <= 0 || product.status === 'Out of Stock';

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (addToCart(product.id, 1)) {
      setCustomerView('checkout');
      const vp = document.getElementById('monitor-screen-viewport');
      vp?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <article className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-[#0284c7]/50 hover:shadow-[0_14px_34px_-16px_rgba(12,44,107,0.22)]">
      {/* Studio Image Surface */}
      <div
        onClick={() => openProductDetail(product.id)}
        className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer border-b border-slate-100"
      >
        <MediaImage
          src={product.imageKey}
          alt={product.name}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full bg-white/95 shadow-sm border border-slate-200/80 transition-colors cursor-pointer ${
            inWishlist ? 'text-rose-600' : 'text-slate-500 hover:text-[#0c2c6b]'
          }`}
        >
          <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-semibold text-[#1543a8]">
              {product.brand} · {product.specs.chargerCapacity}
            </span>
            <span className="flex items-center gap-1 shrink-0 font-mono tabular-nums text-slate-700 font-medium">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3
            onClick={() => openProductDetail(product.id)}
            className="text-[15px] font-bold text-slate-900 leading-snug cursor-pointer group-hover:text-[#1543a8] transition-colors line-clamp-2"
          >
            {product.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="space-y-3.5 pt-3.5 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                {formatINR(product.sellingPrice)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-xs font-semibold text-[#059669] font-mono tabular-nums">
                    {discount}% off
                  </span>
                </>
              )}
            </div>
            <span
              className={`text-[11px] font-semibold shrink-0 ${
                outOfStock
                  ? 'text-rose-600'
                  : product.stock <= product.minStockLevel
                  ? 'text-amber-700'
                  : 'text-[#059669]'
              }`}
            >
              {outOfStock ? 'Out of stock' : 'In stock'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id, 1)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-semibold rounded-lg bg-[#0c2c6b] text-white hover:bg-[#1543a8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer shadow-sm"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
