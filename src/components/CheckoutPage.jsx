import { useState } from 'react';
import {
  CreditCard,
  Landmark,
  Smartphone,
  Banknote,
  MapPin,
  ChevronRight,
  CheckCircle2,
  ShoppingBag,
  AlertCircle,
  Hammer,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import { formatINR } from '../data/products';

const SHIPPING_FEE = 99;
const FREE_SHIPPING_THRESHOLD = 2000;
const CONTRACTOR_MIN_ORDER = 1000; // minimum subtotal for contractor purchases

const paymentMethods = [
  { id: 'upi', icon: Smartphone, color: 'text-purple-600 bg-purple-50' },
  { id: 'razorpay', icon: CreditCard, color: 'text-blue-600 bg-blue-50' },
  { id: 'netbanking', icon: Landmark, color: 'text-teal-600 bg-teal-50' },
  { id: 'cod', icon: Banknote, color: 'text-green-600 bg-green-50' },
];

const banks = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Kotak Mahindra Bank',
];

export default function CheckoutPage({ onSuccess, onBack }) {
  const { user, updateAddress, addOrder } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const { t } = useLang();

  const [payment, setPayment] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const savedAddresses = user?.addresses || [];
  const [selectedSavedId, setSelectedSavedId] = useState(savedAddresses[0]?.id || '');
  const [addr, setAddr] = useState(() => {
    const def = savedAddresses[0] || user?.address || {};
    return { line: def.line || '', city: def.city || '', state: def.state || '', pincode: def.pincode || '' };
  });

  const handleSavedSelect = (id) => {
    setSelectedSavedId(id);
    if (id === '__new__') {
      setAddr({ line: '', city: '', state: '', pincode: '' });
    } else {
      const found = savedAddresses.find((a) => a.id === id);
      if (found) setAddr({ line: found.line, city: found.city, state: found.state, pincode: found.pincode });
    }
  };

  const isContractor = user?.mode === 'contractor';
  const belowContractorMin = isContractor && totalPrice < CONTRACTOR_MIN_ORDER;
  const contractorShortfall = CONTRACTOR_MIN_ORDER - totalPrice;

  const freeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;
  const grandTotal = totalPrice + shipping;

  const handlePlace = () => {
    setProcessing(true);
    setTimeout(() => {
      const order = {
        id: 'ORD-' + Date.now().toString().slice(-8),
        date: new Date().toISOString().slice(0, 10),
        status: 'placed',
        total: grandTotal,
        paymentMethod: payment,
        items: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      };
      addOrder(order);
      clearCart();
      updateAddress(addr);
      setDone(true);
      setProcessing(false);
    }, 1200);
  };

  if (done) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('orderSuccess')}</h1>
          <p className="mt-2 text-gray-500">{t('orderSuccessSub')}</p>
          <button
            onClick={onSuccess}
            className="mt-8 rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600"
          >
            {t('backToShop')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-600"
      >
        <ChevronRight className="h-4 w-4 rotate-180" />
        {t('continueShopping')}
      </button>

      <h1 className="text-2xl font-bold text-gray-900">{t('checkoutTitle')}</h1>

      {/* Contractor minimum order banner */}
      {belowContractorMin && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Hammer className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-bold text-amber-800">Contractor minimum order: {formatINR(CONTRACTOR_MIN_ORDER)}</p>
            <p className="mt-0.5 text-xs text-amber-700">
              Add {formatINR(contractorShortfall)} more to your cart to place this order as a contractor.
              Contractor pricing applies from a minimum subtotal of {formatINR(CONTRACTOR_MIN_ORDER)}.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Left: Form */}
        <div className="space-y-5 lg:col-span-3">
          {/* Address */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MapPin className="h-4 w-4 text-brand-500" /> {t('deliveryAddress')}
            </h2>

            {/* Saved address picker */}
            {savedAddresses.length > 0 && (
              <div className="mb-4">
                <label className="mb-1.5 block text-xs font-semibold text-gray-500">Saved Addresses</label>
                <div className="relative">
                  <select
                    value={selectedSavedId}
                    onChange={(e) => handleSavedSelect(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-3 pr-8 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>{a.label} — {a.line}, {a.city} {a.pincode}</option>
                    ))}
                    <option value="__new__">+ Enter a new address</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            )}

            {/* Address form (manual or editable) */}
            {(selectedSavedId === '__new__' || savedAddresses.length === 0) && (
              <div className="space-y-3">
                <input type="text" value={addr.line} onChange={(e) => setAddr({ ...addr, line: e.target.value })} placeholder={t('addressLine')} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder={t('city')} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                  <input type="text" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} placeholder={t('state')} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                </div>
                <input type="text" inputMode="numeric" maxLength={6} value={addr.pincode} onChange={(e) => setAddr({ ...addr, pincode: e.target.value.replace(/\D/g, '') })} placeholder={t('pincode')} className="w-1/2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <CreditCard className="h-4 w-4 text-brand-500" /> {t('paymentMethod')}
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {paymentMethods.map(({ id, icon: Icon, color }) => (
                <button
                  key={id}
                  onClick={() => setPayment(id)}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition ${
                    payment === id
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`rounded-lg p-2 ${color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-700">{t(id)}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              {payment === 'upi' && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-600">{t('upiId')}</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@upi"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <p className="mt-2 rounded-lg bg-purple-50 p-3 text-xs text-purple-700">
                    Supports GPay, PhonePe, Paytm, BHIM, and all UPI apps.
                  </p>
                </div>
              )}
              {payment === 'netbanking' && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-600">{t('selectBank')}</label>
                  <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500">
                    <option value="">{t('selectBank')}</option>
                    {banks.map((b) => (<option key={b} value={b}>{b}</option>))}
                  </select>
                </div>
              )}
              {payment === 'razorpay' && (
                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-sm font-medium text-blue-800">Card / Wallet Payment</p>
                  <p className="mt-1 text-xs text-blue-600">
                    Pay with credit card, debit card, or wallet.
                  </p>
                </div>
              )}
              {payment === 'cod' && (
                <div className="rounded-lg bg-green-50 p-4">
                  <p className="text-sm font-medium text-green-800">{t('cod')}</p>
                  <p className="mt-1 text-xs text-green-600">
                    Pay in cash when your order is delivered. No extra charges. Available for orders under ₹50,000.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <ShoppingBag className="h-4 w-4 text-brand-500" /> {t('yourCart')}
            </h2>

            <div className="max-h-60 space-y-2.5 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-400">x{item.qty}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-gray-700">{formatINR(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('subtotal')}</span>
                <span className="font-medium">{formatINR(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('shipping')}</span>
                <span className="font-medium text-green-600">{freeShipping ? t('free') : formatINR(SHIPPING_FEE)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-base font-bold">{t('total')}</span>
                <span className="text-xl font-bold">{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={handlePlace}
              disabled={processing || items.length === 0 || belowContractorMin}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processing ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : belowContractorMin ? (
                <>
                  <AlertCircle className="h-4 w-4" />
                  Add {formatINR(contractorShortfall)} more
                </>
              ) : (
                t('placeOrder')
              )}
            </button>
            {belowContractorMin && (
              <p className="mt-2 text-center text-xs text-amber-600">
                Minimum order for contractors is {formatINR(CONTRACTOR_MIN_ORDER)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
