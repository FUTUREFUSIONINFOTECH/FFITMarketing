import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageSquare,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate, formatINR, getDiscountPercent } from '../../utils/format';
import { MediaImage } from '../MediaImage';
import { ProductCard } from '../ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    categories,
    selectedProductId,
    setCustomerView,
    addToCart,
    currentCustomer,
    toggleWishlist,
    notify,
    submitProductReview,
    submitProductOrContactEnquiry,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];
  const category = categories.find((c) => c.id === product.categoryId);

  const [activeImage, setActiveImage] = useState(product.imageKey);
  const [qty, setQty] = useState(1);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqForm, setEnqForm] = useState({
    name: currentCustomer?.fullName || '',
    mobile: currentCustomer?.mobile || '',
    email: currentCustomer?.email || '',
    message: `Requesting bulk / technical details for ${product.name} (${product.modelNumber}).`,
  });
  const [reviewForm, setReviewForm] = useState({
    customerName: currentCustomer?.fullName || '',
    city: currentCustomer?.addresses[0]?.city || 'Chennai, TN',
    rating: 5,
    title: '',
    comment: '',
  });

  // Sync gallery image when product changes
  React.useEffect(() => {
    setActiveImage(product.imageKey);
    setQty(1);
  }, [product.id, product.imageKey]);

  const discount = getDiscountPercent(product.mrp, product.sellingPrice);
  const inWishlist = currentCustomer?.wishlist.includes(product.id) ?? false;
  const outOfStock = product.stock <= 0 || product.status === 'Out of Stock';
  const baseExclGst = Math.round(product.sellingPrice / (1 + product.gstRate / 100));
  const gstPortion = product.sellingPrice - baseExclGst;

  const related = products
    .filter((p) => p.id !== product.id && p.status === 'Active')
    .sort((a, b) => (a.categoryId === product.categoryId ? -1 : 1) - (b.categoryId === product.categoryId ? -1 : 1))
    .slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    notify(`Product link copied for ${product.name}.`, 'info');
  };

  const handleBuyNow = () => {
    if (addToCart(product.id, qty)) {
      setCustomerView('checkout');
      const vp = document.getElementById('monitor-screen-viewport');
      vp?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.customerName.trim() || !reviewForm.title.trim() || !reviewForm.comment.trim()) {
      notify('Please fill in your name, review title, and comment.', 'error');
      return;
    }
    submitProductReview(product.id, reviewForm);
    setReviewForm({ ...reviewForm, title: '', comment: '' });
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqForm.name.trim() || !enqForm.mobile.trim()) {
      notify('Please enter your name and mobile number.', 'error');
      return;
    }
    submitProductOrContactEnquiry({
      productId: product.id,
      productName: product.name,
      name: enqForm.name,
      mobile: enqForm.mobile,
      email: enqForm.email,
      message: enqForm.message,
      type: 'Product Enquiry',
    });
    setEnquiryOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-14">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => setCustomerView('products')}
          className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#1543a8] font-medium cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </button>
        <span className="truncate">
          {category?.name} / {product.subcategory} / {product.modelNumber}
        </span>
      </div>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-[128px] space-y-3">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-[0_14px_34px_-18px_rgba(12,44,107,0.22)]">
            <MediaImage
              src={activeImage}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {product.galleryKeys.map((imgKey, idx) => (
              <button
                key={`${imgKey}-${idx}`}
                type="button"
                onClick={() => setActiveImage(imgKey)}
                className={`aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  activeImage === imgKey
                    ? 'border-[#1543a8] ring-2 ring-[#1543a8]/20'
                    : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <MediaImage
                  src={imgKey}
                  alt={`${product.name} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <p className="text-xs text-slate-500 font-medium">
              {product.brand} · Model {product.modelNumber} · SKU {product.sku}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 text-xs text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-slate-900">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.reviewCount} verified ratings</span>
              <span aria-hidden="true">·</span>
              <span className={outOfStock ? 'text-rose-600 font-semibold' : 'text-emerald-700 font-semibold'}>
                {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} units available)`}
              </span>
            </div>
          </div>

          {/* Pricing & GST Breakdown */}
          <div className="space-y-1.5">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {formatINR(product.sellingPrice)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through font-mono tabular-nums">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-sm font-semibold text-emerald-700 font-mono tabular-nums">
                    Save {discount}% ({formatINR(product.mrp - product.sellingPrice)})
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Inclusive of {product.gstRate}% GST (Base {formatINR(baseExclGst)} + GST {formatINR(gstPortion)}) · Input Tax Credit invoice provided
            </p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {/* Quantity + Primary Purchase Actions */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Quantity</span>
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-mono tabular-nums font-semibold text-slate-900">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product.id, qty)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-45 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-[#0c2c6b] text-white hover:bg-[#1543a8] disabled:opacity-45 cursor-pointer"
              >
                <span>Buy Now</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#1543a8] font-medium cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${inWishlist ? 'text-rose-600 fill-rose-600' : ''}`}
                />
                <span>{inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#1543a8] font-medium cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Product</span>
              </button>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="inline-flex items-center gap-1.5 text-[#1543a8] hover:text-[#0d9488] font-semibold cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Submit Bulk / Technical Enquiry</span>
              </button>
            </div>
          </div>

          {/* Delivery & Warranty */}
          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#1543a8] shrink-0 mt-0.5" />
              <span>{product.deliveryEstimate}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {product.specs.warranty} · Cash on Delivery available up to ₹75,000
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications & Package Contents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Technical Specifications</h2>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200">
                {[
                  ['Charger Capacity', product.specs.chargerCapacity],
                  ['System Type', product.specs.chargerType],
                  ['Connector Type', product.specs.connectorType],
                  ['Input Voltage', product.specs.inputVoltage],
                  ['Output Voltage', product.specs.outputVoltage],
                  ['Output Power', product.specs.outputPower],
                  ['Safety & Protection', product.specs.protectionRating],
                  ['Vehicle Compatibility', product.specs.compatibility],
                  ['Installation Requirements', product.specs.installationRequirements],
                  ['Warranty', product.specs.warranty],
                ].map(([label, value], i) => (
                  <tr key={label} className={i % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'}>
                    <td className="px-4 py-3 font-medium text-slate-600 w-2/5">{label}</td>
                    <td className="px-4 py-3 text-slate-900">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">In the Box</h2>
          <ul className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-2.5 text-sm text-slate-700">
            {product.specs.packageContents.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Customer Reviews & Write a Review */}
      <div className="pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            Verified Customer Reviews ({product.reviews.length})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-slate-500 p-6 border border-slate-200 rounded-xl bg-slate-50">
              No written reviews yet for this model. Be the first buyer to share installation and
              charging feedback.
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="p-5 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">
                      {rev.customerName} · {rev.city}
                    </span>
                    <span className="font-mono tabular-nums">{formatDate(rev.date)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-semibold text-slate-900 ml-1">{rev.title}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-6 border border-slate-200 rounded-xl bg-slate-50 space-y-4"
          >
            <h3 className="text-base font-semibold text-slate-900">Write a Product Review</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={reviewForm.customerName}
                onChange={(e) => setReviewForm({ ...reviewForm, customerName: e.target.value })}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <input
                type="text"
                placeholder="City, State"
                value={reviewForm.city}
                onChange={(e) => setReviewForm({ ...reviewForm, city: e.target.value })}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: r })}
                  className="cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      r <= reviewForm.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              placeholder="Review Headline"
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
            <textarea
              rows={3}
              required
              placeholder="Share charging speed, installation quality, or compatibility experience..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Publish Review
            </button>
          </form>
        </div>
      </div>

      {/* Related Products */}
      <div className="pt-8 border-t border-slate-200 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Related EV Equipment</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>

      {/* Product Enquiry Modal */}
      {enquiryOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setEnquiryOpen(false)}
        >
          <form
            onSubmit={handleEnquirySubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-slate-900">Product Technical Enquiry</h3>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Product: {product.name}</p>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={enqForm.name}
              onChange={(e) => setEnqForm({ ...enqForm, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={enqForm.mobile}
                onChange={(e) => setEnqForm({ ...enqForm, mobile: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={enqForm.email}
                onChange={(e) => setEnqForm({ ...enqForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <textarea
              rows={3}
              required
              value={enqForm.message}
              onChange={(e) => setEnqForm({ ...enqForm, message: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
            >
              Send Enquiry
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
