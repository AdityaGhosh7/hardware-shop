import { useState } from 'react';
import { HeadphonesIcon, ChevronRight, CheckCircle2, Package, RefreshCw, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

const ISSUE_TYPES = [
  { id: 'replacement', label: 'Product Replacement', icon: RefreshCw, color: 'text-blue-600 bg-blue-50' },
  { id: 'refund', label: 'Refund Request', icon: Package, color: 'text-green-600 bg-green-50' },
  { id: 'damaged', label: 'Damaged / Wrong Item', icon: AlertCircle, color: 'text-red-600 bg-red-50' },
  { id: 'missing', label: 'Missing Item', icon: Package, color: 'text-amber-600 bg-amber-50' },
  { id: 'other', label: 'Other Issue', icon: HeadphonesIcon, color: 'text-gray-600 bg-gray-100' },
];

const FAQS = [
  { q: 'How do I return a product?', a: 'Fill out the form above and select "Product Replacement" or "Refund Request". Our team will get back to you within 24 hours with a pickup arrangement.' },
  { q: 'What is the return window?', a: 'We accept returns within 7 days of delivery for most products. Items must be unused and in their original packaging.' },
  { q: 'How long does a refund take?', a: 'Once we receive the returned item, refunds are processed within 5–7 business days to your original payment method.' },
  { q: 'Can contractors return bulk orders?', a: 'Yes. For bulk contractor orders, please mention the order ID and quantity in your support request. Special handling may apply.' },
  { q: 'What if my item arrived damaged?', a: 'Take a photo of the damage and submit it via the form above. We will arrange a free replacement pickup within 48 hours.' },
  { q: 'How do I track my complaint status?', a: 'Once submitted, you will receive a ticket number in your notifications. Our team will update you at every step.' },
];

export default function SupportPage({ onNavigate }) {
  const { user, orders } = useAuth();
  const { addNotification } = useNotifications();
  const [issueType, setIssueType] = useState('replacement');
  const [orderId, setOrderId] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const issueLabel = ISSUE_TYPES.find((t) => t.id === issueType)?.label || issueType;

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = 'TKT-' + Date.now().toString().slice(-6);
    setTicketId(id);
    setSubmitted(true);
    // Notify admin
    addNotification({
      type: 'order_placed',
      title: 'New Support Ticket',
      message: `${id} — ${issueLabel}${orderId ? ` for ${orderId}` : ''}. From: ${user?.phone || 'Guest'}`,
      targetRole: 'admin',
    });
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Ticket Submitted!</h1>
          <p className="mt-2 text-gray-500">Our team will respond within 24 hours.</p>
          <div className="mt-4 rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-500">Ticket ID</p>
            <p className="font-mono text-lg font-bold text-brand-600">{ticketId}</p>
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="mt-6 rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <button onClick={() => onNavigate('home')} className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-brand-600">
          <ChevronRight className="h-4 w-4 rotate-180" /> Back
        </button>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100">
            <HeadphonesIcon className="h-6 w-6 text-brand-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Support</h1>
            <p className="text-sm text-gray-500">Replacement, refunds & order help</p>
          </div>
        </div>
      </div>

      {/* Ticket form */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Raise a Request</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Issue type */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">Issue Type</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ISSUE_TYPES.map(({ id, label, icon: Icon, color }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIssueType(id)}
                  className={`flex items-center gap-2 rounded-xl border-2 p-3 text-left text-xs font-semibold transition ${
                    issueType === id ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className={`rounded-lg p-1.5 ${color}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Order selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500">Related Order (optional)</label>
            {orders && orders.length > 0 ? (
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value="">Select an order...</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>{o.id} — ₹{o.total.toLocaleString('en-IN')} ({o.status})</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. ORD-20260401"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            )}
          </div>

          {/* Contact */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500">Your Phone</label>
            <input
              type="tel"
              inputMode="numeric"
              value={user?.phone || ''}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500"
            />
          </div>

          {/* Message */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500">Describe your issue</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              placeholder="Please describe the issue in detail..."
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={!message.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
          >
            Submit Request
          </button>
        </form>
      </div>

      {/* FAQs */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-700">Frequently Asked Questions</h2>
        </div>
        <div className="divide-y">
          {FAQS.map((faq, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <span className="text-sm font-medium text-gray-800">{faq.q}</span>
                {openFaq === i ? <ChevronUp className="h-4 w-4 shrink-0 text-gray-400" /> : <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />}
              </button>
              {openFaq === i && (
                <div className="border-t bg-gray-50 px-5 py-3">
                  <p className="text-sm text-gray-600">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact details */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Contact Us Directly</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <p>📞 <span className="font-medium">+91 98765 00000</span> (Mon–Sat, 9 AM–7 PM)</p>
          <p>📧 <span className="font-medium">support@mistriji.in</span></p>
          <p>🏪 Shop No. 12, Hardware Market, Sector 18, Delhi – 110001</p>
        </div>
      </div>
    </div>
  );
}
