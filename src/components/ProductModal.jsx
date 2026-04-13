import { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart,
  Check,
  Package,
  Truck,
  Shield,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, getPrice } from '../data/products';

export default function ProductModal({ product, onClose }) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  const mode = user?.mode || 'homeowner';
  const { price, originalPrice } = getPrice(product, mode);
  const images = product.images || [product.image];

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setActiveImage((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setActiveImage((i) => (i - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, images.length]);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 mx-4 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:mx-6">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-20 rounded-full bg-white/90 p-2 text-gray-500 shadow-md backdrop-blur transition hover:bg-white hover:text-gray-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          {/* ── Left: Image Gallery ── */}
          <div className="relative flex flex-col bg-gray-100 md:w-1/2">
            {/* Main image */}
            <div className="relative aspect-square w-full overflow-hidden md:flex-1">
              <img
                src={images[activeImage]}
                alt={product.name}
                className="h-full w-full object-cover transition-all duration-300"
              />
              {product.badge && (
                <span className="absolute left-4 top-4 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                  {product.badge}
                </span>
              )}
              {discount && (
                <span className="absolute right-4 top-4 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
                  -{discount}%
                </span>
              )}

              {/* Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImage((i) => (i - 1 + images.length) % images.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 text-gray-700 shadow backdrop-blur transition hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() =>
                      setActiveImage((i) => (i + 1) % images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 text-gray-700 shadow backdrop-blur transition hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 bg-white p-3 md:bg-gray-100">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === activeImage
                        ? 'border-brand-500 ring-2 ring-brand-500/30'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Product Info ── */}
          <div className="flex flex-1 flex-col overflow-y-auto p-6 md:w-1/2 md:p-8">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-500">
              {product.category}
            </p>
            <h2 className="text-2xl font-bold leading-tight text-gray-900">
              {product.name}
            </h2>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-gray-200 text-gray-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-600">
                {product.rating}
              </span>
              <span className="text-sm text-gray-400">
                ({product.reviews.toLocaleString('en-IN')} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mt-5">
              {mode === 'contractor' && (
                <span className="mb-1.5 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  Contractor Price
                </span>
              )}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-gray-900">
                  {formatINR(price)}
                </span>
                {originalPrice && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      {formatINR(originalPrice)}
                    </span>
                    <span className="rounded-md bg-green-100 px-2 py-0.5 text-sm font-semibold text-green-700">
                      Save {formatINR(originalPrice - price)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-semibold text-gray-700">
                About this product
              </h3>
              <p className="text-sm leading-relaxed text-gray-600">
                {product.description}
              </p>
            </div>

            {/* Trust signals */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                <Package className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-gray-600">In Stock</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                <Truck className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-gray-600">Fast Delivery</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                <Shield className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-gray-600">Warranty</span>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="mt-auto pt-6">
              <button
                onClick={handleAdd}
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-semibold transition ${
                  added
                    ? 'bg-green-500 text-white'
                    : 'bg-brand-500 text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-5 w-5" /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-5 w-5" /> Add to Cart — {formatINR(price)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
