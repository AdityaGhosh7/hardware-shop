import { useState } from 'react';
import { Package, Truck, CheckCircle2, Clock, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { formatINR } from '../data/products';
import InvoiceModal from './InvoiceModal';

const statusConfig = {
  placed:     { icon: Clock,         color: 'text-amber-500 bg-amber-50',  key: 'orderPlaced' },
  processing: { icon: Clock,         color: 'text-blue-500 bg-blue-50',    key: 'orderPlaced' },
  shipped:    { icon: Truck,         color: 'text-blue-500 bg-blue-50',    key: 'orderShipped' },
  delivered:  { icon: CheckCircle2,  color: 'text-green-500 bg-green-50',  key: 'orderDelivered' },
};

function OrderCard({ order, t, onViewInvoice }) {
  const cfg = statusConfig[order.status] || statusConfig.placed;
  const StatusIcon = cfg.icon;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 transition hover:shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-gray-900">{order.id}</p>
          <p className="mt-0.5 text-xs text-gray-400">
            {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.color}`}>
          <StatusIcon className="h-3.5 w-3.5" />
          {t(cfg.key)}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {order.items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {item.name} <span className="text-gray-400">×{item.qty}</span>
            </span>
            <span className="font-medium text-gray-800">{formatINR(item.price * item.qty)}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <span className="text-sm font-bold text-gray-900">{t('total')}</span>
        <span className="text-lg font-bold text-gray-900">{formatINR(order.total)}</span>
      </div>

      <button
        onClick={() => onViewInvoice(order)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
      >
        <FileText className="h-3.5 w-3.5" /> View Invoice
      </button>
    </div>
  );
}

export default function OrdersPage() {
  const { orders, user } = useAuth();
  const { t } = useLang();
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const current  = orders.filter((o) => o.status !== 'delivered');
  const previous = orders.filter((o) => o.status === 'delivered');

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('myOrders')}</h1>

      {orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <Package className="mb-4 h-16 w-16 text-gray-200" />
          <h3 className="text-lg font-semibold text-gray-700">{t('noOrders')}</h3>
          <p className="mt-1 text-sm text-gray-500">{t('noOrdersSub')}</p>
        </div>
      ) : (
        <>
          {current.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">{t('currentOrders')}</h2>
              <div className="space-y-4">
                {current.map((o) => <OrderCard key={o.id} order={o} t={t} onViewInvoice={setInvoiceOrder} />)}
              </div>
            </div>
          )}

          {previous.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">{t('previousOrders')}</h2>
              <div className="space-y-4">
                {previous.map((o) => <OrderCard key={o.id} order={o} t={t} onViewInvoice={setInvoiceOrder} />)}
              </div>
            </div>
          )}
        </>
      )}

      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} buyer={user} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
