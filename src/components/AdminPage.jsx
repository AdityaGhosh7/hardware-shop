import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Package,
  Tag,
  CheckCircle2,
  XCircle,
  Pencil,
  X,
  Save,
  Boxes,
  AlertTriangle,
  Plus,
  Trash2,
  ImagePlus,
  Star,
  Image as ImageIcon,
  Upload,
  Camera,
  ShoppingBag,
  Truck,
  Clock,
  ChevronDown,
  User,
  FileText,
  TrendingUp,
  IndianRupee,
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, categories } from '../data/products';
import InvoiceModal from './InvoiceModal';

const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'delivered'];

const STATUS_STYLES = {
  placed:     { bg: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500',    label: 'Placed' },
  processing: { bg: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500',   label: 'Processing' },
  shipped:    { bg: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500',  label: 'Shipped' },
  delivered:  { bg: 'bg-green-100 text-green-700',   dot: 'bg-green-500',   label: 'Delivered' },
};

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || { bg: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400', label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

/* ── Orders Tab ────────────────────────────────────────────────── */
function OrdersTab() {
  const { allOrders, updateOrderStatus } = useAuth();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const filtered = useMemo(() => {
    let list = [...allOrders];
    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          (o.buyerPhone || '').toLowerCase().includes(q) ||
          (o.buyerName || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [allOrders, statusFilter, search]);

  const counts = useMemo(() => ({
    all: allOrders.length,
    placed: allOrders.filter((o) => o.status === 'placed').length,
    processing: allOrders.filter((o) => o.status === 'processing').length,
    shipped: allOrders.filter((o) => o.status === 'shipped').length,
    delivered: allOrders.filter((o) => o.status === 'delivered').length,
  }), [allOrders]);

  return (
    <div>
      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {['placed', 'processing', 'shipped', 'delivered'].map((s) => {
          const style = STATUS_STYLES[s];
          const icons = { placed: Package, processing: Clock, shipped: Truck, delivered: CheckCircle2 };
          const Icon = icons[s];
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)}
              className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                statusFilter === s ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className={`rounded-lg p-2 ${style.bg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">{counts[s]}</p>
                <p className="text-xs font-medium text-gray-500">{style.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by order ID or buyer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="all">All Statuses ({counts.all})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_STYLES[s].label} ({counts[s]})</option>
          ))}
        </select>
        <span className="ml-auto text-sm text-gray-400">{filtered.length} orders</span>
      </div>

      {/* Orders list */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 py-16 text-center">
          <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-gray-200" />
          <p className="text-sm text-gray-400">No orders match your filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isExpanded = expandedId === order.id;
            const currentIdx = ORDER_STATUSES.indexOf(order.status);
            return (
              <div key={order.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                {/* Header row */}
                <div className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-gray-900">{order.id}</span>
                      <StatusBadge status={order.status} />
                      {order.buyerMode === 'contractor' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Contractor</span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {order.buyerName || order.buyerPhone || 'Unknown'}
                        {order.buyerName && <span className="text-gray-400">({order.buyerPhone})</span>}
                      </span>
                      <span>{order.date}</span>
                      <span className="font-semibold text-gray-700">{formatINR(order.total)}</span>
                      <span>{order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {/* Status stepper selector */}
                  <div className="flex items-center gap-1.5">
                    {ORDER_STATUSES.map((s, idx) => {
                      const style = STATUS_STYLES[s];
                      const isPast = idx < currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <button
                          key={s}
                          onClick={() => updateOrderStatus(order.id, s)}
                          title={`Mark as ${style.label}`}
                          className={`h-2.5 w-2.5 rounded-full transition hover:scale-125 ${
                            isCurrent ? style.dot + ' ring-2 ring-offset-1 ring-gray-400' :
                            isPast ? 'bg-gray-300' : 'bg-gray-200 hover:bg-gray-400'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Status dropdown */}
                  <div className="relative">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="cursor-pointer appearance-none rounded-lg border border-gray-300 bg-white py-1.5 pl-3 pr-7 text-xs font-semibold text-gray-700 transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_STYLES[s].label}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
                  </div>

                  <button
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  >
                    <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Progress bar */}
                <div className="px-4 pb-3">
                  <div className="flex items-center gap-0">
                    {ORDER_STATUSES.map((s, idx) => {
                      const style = STATUS_STYLES[s];
                      const filled = idx <= currentIdx;
                      return (
                        <div key={s} className="flex flex-1 items-center">
                          <div className={`h-1.5 flex-1 rounded-full transition-colors ${filled ? style.dot : 'bg-gray-200'}`} />
                          {idx < ORDER_STATUSES.length - 1 && <div className="w-0.5" />}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-1 flex justify-between">
                    {ORDER_STATUSES.map((s, idx) => {
                      const style = STATUS_STYLES[s];
                      const isCurrent = idx === currentIdx;
                      return (
                        <span
                          key={s}
                          className={`text-[10px] font-medium ${isCurrent ? 'text-gray-800' : 'text-gray-400'}`}
                        >
                          {style.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Expanded items */}
                {isExpanded && (
                  <div className="border-t border-gray-100 px-4 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Items</p>
                    <div className="space-y-1.5">
                      {(order.items || []).map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">{item.name} <span className="text-gray-400">×{item.qty}</span></span>
                          <span className="font-medium text-gray-800">{formatINR(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t pt-2">
                      <span className="text-sm font-bold text-gray-900">Total: {formatINR(order.total)}</span>
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <FileText className="h-3.5 w-3.5" /> View Invoice
                      </button>
                    </div>
                    {order.paymentMethod && (
                      <p className="mt-1 text-xs text-gray-400">Paid via {order.paymentMethod.toUpperCase()}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}

/* ── Sales History Tab ──────────────────────────────────────────── */
function SalesHistoryTab() {
  const { allOrders } = useAuth();
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const filtered = useMemo(() => {
    let list = [...allOrders].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((o) => o.id.toLowerCase().includes(q) || (o.buyerPhone || '').includes(q) || (o.buyerName || '').toLowerCase().includes(q));
    }
    if (dateFilter !== 'all') {
      const now = new Date();
      list = list.filter((o) => {
        const d = new Date(o.date);
        if (dateFilter === '7d') return (now - d) <= 7 * 86400000;
        if (dateFilter === '30d') return (now - d) <= 30 * 86400000;
        if (dateFilter === '90d') return (now - d) <= 90 * 86400000;
        return true;
      });
    }
    return list;
  }, [allOrders, search, dateFilter]);

  const revenue = useMemo(() => filtered.reduce((s, o) => s + o.total, 0), [filtered]);
  const deliveredRevenue = useMemo(() => filtered.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.total, 0), [filtered]);

  return (
    <div>
      {/* Revenue summary */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-semibold text-gray-400">Total Orders</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{filtered.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-semibold text-gray-400">Total Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{formatINR(revenue)}</p>
        </div>
        <div className="rounded-xl border border-green-100 bg-green-50 p-4">
          <p className="text-xs font-semibold text-green-600">Delivered Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-green-800">{formatINR(deliveredRevenue)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-semibold text-gray-400">Avg Order Value</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{filtered.length ? formatINR(Math.round(revenue / filtered.length)) : '—'}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search order / buyer..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
        </div>
        <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="all">All Time</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
        <span className="ml-auto text-sm text-gray-400">{filtered.length} invoices</span>
      </div>

      {/* Invoice list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Invoice</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Buyer</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Date</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Items</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Amount</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-sm text-gray-400">No sales records found</td></tr>
              ) : filtered.map((order) => (
                <tr key={order.id} className="transition hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-gray-900">INV-{order.id.replace('ORD-', '')}</p>
                    <p className="text-[11px] text-gray-400">{order.id}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-gray-800">{order.buyerName || '—'}</p>
                    <p className="text-[11px] text-gray-400">{order.buyerPhone}</p>
                    {order.buyerMode === 'contractor' && (
                      <span className="mt-0.5 inline-block rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">Contractor</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-gray-600">{order.items?.length || 0}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatINR(order.total)}</td>
                  <td className="px-4 py-3 text-center">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => setInvoiceOrder(order)}
                      className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <FileText className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4">
      <div className={`rounded-lg p-2.5 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs font-medium text-gray-500">{label}</p>
      </div>
    </div>
  );
}

/* ── Camera Capture Modal ─────────────────────────────────────── */
function CameraModal({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');

  const startCamera = (facing) => {
    setReady(false);
    setError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => setReady(true);
        }
      })
      .catch(() => setError('Camera access denied or unavailable. Please allow camera permissions.'));
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const switchCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const snap = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) onCapture(URL.createObjectURL(blob));
      onClose();
    }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-gray-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-700 px-4 py-3">
          <span className="text-sm font-bold text-white">Take Photo</span>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-black">
          {error ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <Camera className="h-10 w-10 text-red-400" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          ) : (
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
          )}
          {!ready && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-600 border-t-white" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 border-t border-gray-700 px-4 py-4">
          <button
            type="button"
            onClick={switchCamera}
            className="rounded-full bg-gray-700 p-3 text-gray-300 transition hover:bg-gray-600 hover:text-white"
            title="Switch camera"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/><path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"/><circle cx="12" cy="12" r="3"/><path d="m18 22-3-3 3-3"/><path d="m6 2 3 3-3 3"/></svg>
          </button>
          <button
            type="button"
            onClick={snap}
            disabled={!ready}
            className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/20 transition hover:bg-white/40 disabled:opacity-40"
            title="Capture"
          >
            <div className="h-12 w-12 rounded-full bg-white" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-gray-700 p-3 text-gray-300 transition hover:bg-gray-600 hover:text-white"
            title="Cancel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}

/* ── Image Manager (shared by EditModal & AddModal) ───────────── */
function ImageManager({ images, onAdd, onRemove, onSetThumbnail, thumbnailUrl }) {
  const [newUrl, setNewUrl] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const galleryRef = useRef(null);

  const handleAdd = () => {
    const url = newUrl.trim();
    if (!url) return;
    onAdd(url);
    setNewUrl('');
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      onAdd(url);
    });
    e.target.value = '';
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-gray-600">Product Images</label>

      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-2">
          {images.map((url, i) => (
            <div key={i} className="group relative overflow-hidden rounded-lg border border-gray-200">
              <img src={url} alt="" className="h-20 w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onSetThumbnail(url)}
                  title="Set as thumbnail"
                  className={`rounded-full p-1.5 transition ${
                    thumbnailUrl === url
                      ? 'bg-yellow-400 text-white'
                      : 'bg-white/90 text-gray-600 hover:bg-yellow-400 hover:text-white'
                  }`}
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  title="Remove image"
                  className="rounded-full bg-white/90 p-1.5 text-red-500 transition hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {thumbnailUrl === url && (
                <span className="absolute left-1 top-1 rounded bg-yellow-400 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  THUMB
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload buttons */}
      <div className="mb-2 flex gap-2">
        <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-gray-300 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
        >
          <Upload className="h-4 w-4" /> From Gallery
        </button>
        <button
          type="button"
          onClick={() => setShowCamera(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-gray-300 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
        >
          <Camera className="h-4 w-4" /> Take Photo
        </button>
      </div>

      {/* URL input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
          placeholder="Or paste image URL..."
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="flex shrink-0 items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          <ImagePlus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
      {images.length === 0 && (
        <p className="mt-1.5 text-xs text-gray-400">Upload from device, take a photo, or paste a URL.</p>
      )}

      {showCamera && (
        <CameraModal
          onCapture={(url) => onAdd(url)}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}

/* ── Dual Pricing Section ──────────────────────────────────────── */
function PricingFields({ label, price, originalPrice, onPriceChange, onOriginalChange, accentColor = 'brand' }) {
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const colorMap = { brand: 'border-brand-200 bg-brand-50', amber: 'border-amber-200 bg-amber-50' };

  return (
    <div className={`rounded-lg border p-3 ${colorMap[accentColor] || colorMap.brand}`}>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-gray-600">Selling Price (₹)</label>
          <input type="number" min={0} value={price} onChange={(e) => onPriceChange(e.target.value)} placeholder="—" className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-gray-600">MRP / Original (₹)</label>
          <input type="number" min={0} value={originalPrice} onChange={(e) => onOriginalChange(e.target.value)} placeholder="No discount" className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
        </div>
      </div>
      {originalPrice && price && Number(price) < Number(originalPrice) && (
        <p className="mt-2 text-xs text-green-700">
          Discount: <strong>{discount}%</strong> — saves {formatINR(originalPrice - price)}
        </p>
      )}
    </div>
  );
}

/* ── Edit Modal ────────────────────────────────────────────────── */
function EditModal({ product, onSave, onClose, onAddImage, onRemoveImage, onSetThumbnail }) {
  const [form, setForm] = useState({
    name: product.name,
    description: product.description || '',
    category: product.category,
    price: product.price,
    originalPrice: product.originalPrice || '',
    contractorPrice: product.contractorPrice || '',
    contractorOriginalPrice: product.contractorOriginalPrice || '',
    badge: product.badge || '',
    inStock: product.inStock,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(product.id, {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      contractorPrice: form.contractorPrice ? Number(form.contractorPrice) : null,
      contractorOriginalPrice: form.contractorOriginalPrice ? Number(form.contractorOriginalPrice) : null,
      badge: form.badge || null,
      inStock: form.inStock,
    });
    onClose();
  };

  const productCategories = categories.filter((c) => c !== 'All');

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img src={product.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
            <div>
              <h3 className="text-sm font-bold text-gray-900">Edit Product</h3>
              <p className="text-xs text-gray-500">ID: {product.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Product Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500">
              {productCategories.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>

          <PricingFields
            label="Home Owner Pricing"
            price={form.price}
            originalPrice={form.originalPrice}
            onPriceChange={(v) => setForm({ ...form, price: v })}
            onOriginalChange={(v) => setForm({ ...form, originalPrice: v })}
            accentColor="brand"
          />

          <PricingFields
            label="Contractor Pricing"
            price={form.contractorPrice}
            originalPrice={form.contractorOriginalPrice}
            onPriceChange={(v) => setForm({ ...form, contractorPrice: v })}
            onOriginalChange={(v) => setForm({ ...form, contractorOriginalPrice: v })}
            accentColor="amber"
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Badge / Label</label>
            <input type="text" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Best Seller, Sale, Premium" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Product description..." className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
          </div>

          <ImageManager
            images={product.images || []}
            thumbnailUrl={product.image}
            onAdd={(url) => onAddImage(product.id, url)}
            onRemove={(idx) => onRemoveImage(product.id, idx)}
            onSetThumbnail={(url) => onSetThumbnail(product.id, url)}
          />

          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
            <span className="text-sm font-medium text-gray-700">In Stock</span>
            <button type="button" onClick={() => setForm({ ...form, inStock: !form.inStock })} className={`relative h-6 w-11 rounded-full transition ${form.inStock ? 'bg-green-500' : 'bg-gray-300'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${form.inStock ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>

          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600">
            <Save className="h-4 w-4" /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Add New Product Modal ─────────────────────────────────────── */
function AddProductModal({ onAdd, onClose }) {
  const productCategories = categories.filter((c) => c !== 'All');
  const [form, setForm] = useState({
    name: '',
    category: productCategories[0],
    price: '',
    originalPrice: '',
    contractorPrice: '',
    contractorOriginalPrice: '',
    badge: '',
    description: '',
    inStock: true,
  });
  const [images, setImages] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;
    onAdd({
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      contractorPrice: form.contractorPrice ? Number(form.contractorPrice) : null,
      contractorOriginalPrice: form.contractorOriginalPrice ? Number(form.contractorOriginalPrice) : null,
      badge: form.badge || null,
      description: form.description,
      inStock: form.inStock,
      images,
      image: images[0] || '',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-100">
              <Package className="h-6 w-6 text-brand-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Add New Product</h3>
              <p className="text-xs text-gray-500">Fill in the details below</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Product Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. DeWalt 20V Cordless Drill"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {productCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <PricingFields
            label="Home Owner Pricing *"
            price={form.price}
            originalPrice={form.originalPrice}
            onPriceChange={(v) => setForm({ ...form, price: v })}
            onOriginalChange={(v) => setForm({ ...form, originalPrice: v })}
            accentColor="brand"
          />

          <PricingFields
            label="Contractor Pricing"
            price={form.contractorPrice}
            originalPrice={form.contractorOriginalPrice}
            onPriceChange={(v) => setForm({ ...form, contractorPrice: v })}
            onOriginalChange={(v) => setForm({ ...form, contractorOriginalPrice: v })}
            accentColor="amber"
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Badge / Label</label>
            <input
              type="text"
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              placeholder="e.g. Best Seller, Sale, Premium, New"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Product description..."
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Images */}
          <ImageManager
            images={images}
            thumbnailUrl={images[0] || ''}
            onAdd={(url) => setImages((prev) => [...prev, url])}
            onRemove={(idx) => setImages((prev) => prev.filter((_, i) => i !== idx))}
            onSetThumbnail={(url) => {
              setImages((prev) => {
                const without = prev.filter((u) => u !== url);
                return [url, ...without];
              });
            }}
          />

          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
            <span className="text-sm font-medium text-gray-700">In Stock</span>
            <button
              type="button"
              onClick={() => setForm({ ...form, inStock: !form.inStock })}
              className={`relative h-6 w-11 rounded-full transition ${form.inStock ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${form.inStock ? 'left-[22px]' : 'left-0.5'}`}
              />
            </button>
          </div>

          <button
            type="submit"
            disabled={!form.name.trim() || !form.price}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Admin Page ────────────────────────────────────────────────── */
export default function AdminPage() {
  const { inventory, updateProduct, addProduct, deleteProduct, toggleStock, addImage, removeImage, setThumbnail } = useInventory();
  const { allOrders } = useAuth();
  const [activeTab, setActiveTab] = useState('inventory');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('all');
  const [editProduct, setEditProduct] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const pendingOrderCount = allOrders.filter((o) => o.status === 'placed' || o.status === 'processing').length;

  const filtered = useMemo(() => {
    let list = inventory;
    if (catFilter !== 'All') list = list.filter((p) => p.category === catFilter);
    if (stockFilter === 'in') list = list.filter((p) => p.inStock);
    if (stockFilter === 'out') list = list.filter((p) => !p.inStock);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.id.toString().includes(q)
      );
    }
    return list;
  }, [inventory, catFilter, stockFilter, search]);

  const totalProducts = inventory.length;
  const inStockCount = inventory.filter((p) => p.inStock).length;
  const outOfStockCount = totalProducts - inStockCount;
  const onDiscount = inventory.filter((p) => p.originalPrice).length;

  const handleSave = (id, updates) => updateProduct(id, updates);

  const handleAddProduct = (product) => addProduct(product);

  useEffect(() => {
    if (editProduct) {
      const fresh = inventory.find((p) => p.id === editProduct.id);
      if (fresh && fresh !== editProduct) setEditProduct(fresh);
    }
  }, [inventory, editProduct]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Manage products, pricing, stock, and orders</p>
        </div>
        {activeTab === 'inventory' && (
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        )}
      </div>

      {/* Tab switcher */}
      <div className="mb-6 flex gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
            activeTab === 'inventory' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Boxes className="h-4 w-4" /> Inventory
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
            activeTab === 'orders' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <ShoppingBag className="h-4 w-4" /> Orders
          {pendingOrderCount > 0 && (
            <span className="absolute right-3 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {pendingOrderCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
            activeTab === 'sales' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <TrendingUp className="h-4 w-4" /> Sales History
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && <OrdersTab />}

      {/* Sales History Tab */}
      {activeTab === 'sales' && <SalesHistoryTab />}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && <>
      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Boxes} label="Total Products" value={totalProducts} color="bg-blue-50 text-blue-600" />
        <StatCard icon={CheckCircle2} label="In Stock" value={inStockCount} color="bg-green-50 text-green-600" />
        <StatCard icon={AlertTriangle} label="Out of Stock" value={outOfStockCount} color="bg-red-50 text-red-600" />
        <StatCard icon={Tag} label="On Discount" value={onDiscount} color="bg-amber-50 text-amber-600" />
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <span className="ml-auto text-sm text-gray-400">{filtered.length} products</span>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-4 py-3 font-semibold text-gray-600">Product</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Category</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Home Price</th>
                <th className="hidden px-4 py-3 text-right font-semibold text-gray-600 md:table-cell">Contractor</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Badge</th>
                <th className="hidden px-4 py-3 text-center font-semibold text-gray-600 sm:table-cell">Images</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Stock</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => {
                return (
                  <tr key={p.id} className={`transition hover:bg-gray-50 ${!p.inStock ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.image ? (
                          <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                            <ImageIcon className="h-5 w-5 text-gray-300" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-400">ID: {p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.category}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-semibold text-gray-900">{formatINR(p.price)}</span>
                      {p.originalPrice ? <span className="ml-1 text-xs text-gray-400 line-through">{formatINR(p.originalPrice)}</span> : null}
                    </td>
                    <td className="hidden px-4 py-3 text-right md:table-cell">
                      {p.contractorPrice ? (
                        <>
                          <span className="font-semibold text-amber-700">{formatINR(p.contractorPrice)}</span>
                          {p.contractorOriginalPrice ? <span className="ml-1 text-xs text-gray-400 line-through">{formatINR(p.contractorOriginalPrice)}</span> : null}
                        </>
                      ) : (
                        <span className="text-xs text-gray-300">Same</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.badge ? (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                          {p.badge}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-center sm:table-cell">
                      <span className="text-xs font-medium text-gray-500">{(p.images || []).length}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleStock(p.id)}
                        className="inline-flex items-center gap-1"
                        title="Click to toggle"
                      >
                        {p.inStock ? (
                          <span className="flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                            <CheckCircle2 className="h-3 w-3" /> In Stock
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            <XCircle className="h-3 w-3" /> Out
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setEditProduct(p)}
                          className="rounded-lg bg-gray-100 p-2 text-gray-500 transition hover:bg-brand-50 hover:text-brand-600"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${p.name}"?`)) deleteProduct(p.id);
                          }}
                          className="rounded-lg bg-gray-100 p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-gray-400">
            No products match your filters.
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editProduct && (
        <EditModal
          key={editProduct.id + '-' + (editProduct.images || []).length}
          product={editProduct}
          onSave={handleSave}
          onClose={() => setEditProduct(null)}
          onAddImage={addImage}
          onRemoveImage={removeImage}
          onSetThumbnail={setThumbnail}
        />
      )}

      {/* Add modal */}
      {showAdd && (
        <AddProductModal
          onAdd={handleAddProduct}
          onClose={() => setShowAdd(false)}
        />
      )}
      </>}
    </div>
  );
}
