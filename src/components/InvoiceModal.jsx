import { X, Printer, Wrench } from 'lucide-react';
import { formatINR } from '../data/products';

function pad(n) { return String(n).padStart(2, '0'); }

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

function invoiceNumber(orderId) {
  return 'INV-' + (orderId || '').replace('ORD-', '');
}

const SHIPPING_THRESHOLD = 2000;
const SHIPPING_FEE = 99;

export default function InvoiceModal({ order, buyer, onClose }) {
  if (!order) return null;

  const itemsSubtotal = (order.items || []).reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = itemsSubtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  // Use stored order.total as source of truth; derive breakdown
  const grandTotal = order.total;

  const handlePrint = () => {
    const el = document.getElementById('invoice-content');
    const win = window.open('', '_blank', 'width=800,height=900');
    win.document.write(`
      <html>
        <head>
          <title>Invoice ${invoiceNumber(order.id)}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
            .brand { display: flex; align-items: center; gap: 10px; }
            .brand-icon { width: 36px; height: 36px; background: #e85d04; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px; }
            .brand-name { font-size: 20px; font-weight: 800; }
            .brand-sub { font-size: 11px; color: #666; }
            .inv-meta { text-align: right; }
            .inv-meta .inv-no { font-size: 18px; font-weight: 700; color: #e85d04; }
            .inv-meta p { font-size: 12px; color: #555; margin-top: 2px; }
            .divider { border-top: 1px solid #e5e7eb; margin: 16px 0; }
            .billing { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
            .billing h3 { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #888; margin-bottom: 6px; }
            .billing p { font-size: 13px; color: #333; line-height: 1.5; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #888; padding: 8px 12px; text-align: left; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
            th:last-child, td:last-child { text-align: right; }
            th:nth-child(2), td:nth-child(2) { text-align: center; }
            td { font-size: 13px; padding: 10px 12px; border-bottom: 1px solid #f3f4f6; color: #333; }
            .totals { margin-left: auto; width: 260px; }
            .totals-row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; color: #555; }
            .totals-row.grand { font-size: 16px; font-weight: 800; color: #111; border-top: 2px solid #111; margin-top: 8px; padding-top: 8px; }
            .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #999; }
            .paid-stamp { display: inline-block; border: 2px solid #16a34a; color: #16a34a; font-weight: 800; font-size: 13px; padding: 4px 12px; border-radius: 6px; letter-spacing: 0.08em; transform: rotate(-3deg); }
          </style>
        </head>
        <body>${el.innerHTML}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b bg-gray-50 px-5 py-3">
          <span className="text-sm font-bold text-gray-700">Invoice — {invoiceNumber(order.id)}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Download
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-200">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div id="invoice-content" className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
                <Wrench className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-base font-extrabold text-gray-900">Mistri Ji</div>
                <div className="text-xs text-gray-500">Hardware & Supplies</div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold text-brand-600">{invoiceNumber(order.id)}</p>
              <p className="mt-0.5 text-xs text-gray-500">Date: {formatDate(order.date)}</p>
              <p className="text-xs text-gray-500">Status: <span className="font-semibold capitalize text-gray-800">{order.status}</span></p>
            </div>
          </div>

          <div className="my-4 border-t border-gray-200" />

          {/* Billing Info */}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-gray-400">From</p>
              <p className="font-semibold text-gray-900">Mistri Ji</p>
              <p className="text-xs text-gray-500">Shop No. 12, Hardware Market</p>
              <p className="text-xs text-gray-500">Sector 18, Delhi – 110001</p>
              <p className="text-xs text-gray-500">GSTIN: 07AABCI1234F1Z5</p>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-gray-400">Bill To</p>
              <p className="font-semibold text-gray-900">{order.buyerName || buyer?.name || 'Customer'}</p>
              <p className="text-xs text-gray-500">{order.buyerPhone || buyer?.phone || ''}</p>
              {buyer?.address?.line && (
                <>
                  <p className="text-xs text-gray-500">{buyer.address.line}</p>
                  <p className="text-xs text-gray-500">{[buyer.address.city, buyer.address.state].filter(Boolean).join(', ')} — {buyer.address.pincode}</p>
                </>
              )}
              <p className="mt-1 text-[11px] font-semibold capitalize text-brand-600">{order.buyerMode || buyer?.mode || 'homeowner'}</p>
            </div>
          </div>

          <div className="my-4 border-t border-gray-200" />

          {/* Items table */}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400">Item</th>
                <th className="px-3 py-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">Qty</th>
                <th className="px-3 py-2.5 text-right text-[11px] font-bold uppercase tracking-wider text-gray-400">Unit Price</th>
                <th className="px-3 py-2.5 text-right text-[11px] font-bold uppercase tracking-wider text-gray-400">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(order.items || []).map((item, i) => (
                <tr key={i}>
                  <td className="px-3 py-2.5 text-gray-800">{item.name}</td>
                  <td className="px-3 py-2.5 text-center text-gray-600">{item.qty}</td>
                  <td className="px-3 py-2.5 text-right text-gray-600">{formatINR(item.price)}</td>
                  <td className="px-3 py-2.5 text-right font-medium text-gray-900">{formatINR(item.price * item.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="ml-auto w-60">
            <div className="flex justify-between py-1 text-sm text-gray-500">
              <span>Subtotal</span><span>{formatINR(itemsSubtotal)}</span>
            </div>
            <div className="flex justify-between py-1 text-sm text-gray-500">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="mt-1 flex justify-between border-t-2 border-gray-900 pt-2 text-base font-extrabold text-gray-900">
              <span>Grand Total</span><span>{formatINR(grandTotal)}</span>
            </div>
            <p className="mt-1 text-right text-[11px] text-gray-400">All prices inclusive of GST</p>
          </div>

          {/* Payment info */}
          <div className="mt-5 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
            <div className="text-xs text-gray-500">
              <span className="font-semibold text-gray-700">Payment: </span>
              {(order.paymentMethod || 'COD').toUpperCase()}
            </div>
            <span className="rounded-md border-2 border-green-600 px-3 py-0.5 text-xs font-extrabold uppercase tracking-widest text-green-700">
              {order.status === 'delivered' ? 'Paid' : 'Confirmed'}
            </span>
          </div>

          <p className="mt-5 text-center text-xs text-gray-400">
            Thank you for shopping at Mistri Ji! For support: support@mistriji.in | +91 98765 00000
          </p>
        </div>
      </div>
    </div>
  );
}
