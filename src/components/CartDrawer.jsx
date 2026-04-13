import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import { formatINR } from '../data/products';

function CartItem({ item }) {
  const { updateQty, removeItem } = useCart();

  return (
    <div className="flex gap-3 rounded-xl bg-gray-50 p-3">
      <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
      <div className="flex flex-1 flex-col">
        <h4 className="text-sm font-semibold leading-snug text-gray-900 line-clamp-2">{item.name}</h4>
        <p className="mt-0.5 text-sm font-bold text-brand-600">{formatINR(item.price)}</p>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button onClick={() => updateQty(item.id, item.qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-100">
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
            <button onClick={() => updateQty(item.id, item.qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-100">
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <button onClick={() => removeItem(item.id)} className="text-gray-400 transition hover:text-red-500">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const SHIPPING_FEE = 99;
const FREE_SHIPPING_THRESHOLD = 2000;

export default function CartDrawer({ onCheckout }) {
  const { items, isOpen, setCartOpen, totalItems, totalPrice, clearCart } = useCart();
  const { t } = useLang();

  const freeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setCartOpen(false)} />
      )}
      <div className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-bold text-gray-900">
              {t('yourCart')}
              {totalItems > 0 && (
                <span className="ml-1.5 text-sm font-normal text-gray-500">
                  ({totalItems} {totalItems === 1 ? t('item') : t('items')})
                </span>
              )}
            </h2>
          </div>
          <button onClick={() => setCartOpen(false)} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
            <ShoppingBag className="mb-4 h-16 w-16 text-gray-200" />
            <h3 className="text-lg font-semibold text-gray-700">{t('cartEmpty')}</h3>
            <p className="mt-1 text-sm text-gray-500">{t('cartEmptySub')}</p>
            <button onClick={() => setCartOpen(false)} className="mt-6 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {t('continueShopping')}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((item) => <CartItem key={item.id} item={item} />)}
            </div>
            <div className="border-t bg-gray-50 px-5 py-5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm text-gray-500">{t('subtotal')}</span>
                <span className="text-sm font-medium text-gray-700">{formatINR(totalPrice)}</span>
              </div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-gray-500">{t('shipping')}</span>
                <span className="text-sm font-medium text-green-600">{freeShipping ? t('free') : formatINR(SHIPPING_FEE)}</span>
              </div>
              {!freeShipping && <p className="mb-3 text-xs text-gray-400">{t('freeShippingNote')}</p>}
              <div className="mb-5 flex items-center justify-between border-t pt-3">
                <span className="text-base font-bold text-gray-900">{t('total')}</span>
                <span className="text-xl font-bold text-gray-900">{formatINR(totalPrice + shipping)}</span>
              </div>
              <button
                onClick={() => { setCartOpen(false); onCheckout(); }}
                className="w-full rounded-lg bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
              >
                {t('checkout')}
              </button>
              <button onClick={clearCart} className="mt-2 w-full py-2 text-sm font-medium text-gray-500 transition hover:text-red-500">
                {t('clearCart')}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
