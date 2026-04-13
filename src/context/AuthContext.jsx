import { createContext, useContext, useState, useCallback } from 'react';
import { useNotifications } from './NotificationContext';

const AuthContext = createContext(null);

const ADMIN_PIN = '1234';
const PROFILE_KEY = (phone) => `mj_profile_${phone}`;

function loadProfile(phone) {
  try {
    const raw = localStorage.getItem(PROFILE_KEY(phone));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveProfile(phone, data) {
  try {
    localStorage.setItem(PROFILE_KEY(phone), JSON.stringify(data));
  } catch {}
}

const DEMO_ORDERS = [
  {
    id: 'ORD-20260401', date: '2026-04-01', status: 'shipped', total: 11348,
    items: [
      { name: 'DeWalt 20V Cordless Drill', qty: 1, price: 10899 },
      { name: 'Godrej Nav-tal 6 Lever Padlock', qty: 1, price: 449 },
    ],
  },
  {
    id: 'ORD-20260325', date: '2026-03-25', status: 'delivered', total: 2798,
    items: [
      { name: 'Fevicol SH — 1 kg', qty: 2, price: 299 },
      { name: 'Rain Shower Head — 8 inch SS', qty: 1, price: 1299 },
      { name: 'Stainless Steel Door Handle — Satin', qty: 1, price: 799 },
    ],
  },
  {
    id: 'ORD-20260310', date: '2026-03-10', status: 'delivered', total: 4098,
    items: [
      { name: 'Stanley 16-Piece Screwdriver Set', qty: 1, price: 1999 },
      { name: 'Self-Tapping Screws — 100 pcs (M4×25)', qty: 2, price: 249 },
      { name: 'Premium Paint Roller Kit (9")', qty: 1, price: 1599 },
    ],
  },
];

const ALL_DEMO_ORDERS = [
  { id: 'ORD-20260401', date: '2026-04-01', status: 'shipped', total: 11348, paymentMethod: 'upi', buyerPhone: '+91 98765 43210', buyerName: 'Rahul S.', buyerMode: 'contractor', items: [{ name: 'DeWalt 20V Cordless Drill', qty: 1, price: 10899 }, { name: 'Godrej Nav-tal 6 Lever Padlock', qty: 1, price: 449 }] },
  { id: 'ORD-20260325', date: '2026-03-25', status: 'delivered', total: 2798, paymentMethod: 'cod', buyerPhone: '+91 98765 43210', buyerName: 'Rahul S.', buyerMode: 'contractor', items: [{ name: 'Fevicol SH — 1 kg', qty: 2, price: 299 }, { name: 'Rain Shower Head — 8 inch SS', qty: 1, price: 1299 }, { name: 'Stainless Steel Door Handle — Satin', qty: 1, price: 799 }] },
  { id: 'ORD-20260318', date: '2026-03-18', status: 'processing', total: 3250, paymentMethod: 'netbanking', buyerPhone: '+91 87654 32109', buyerName: 'Priya M.', buyerMode: 'homeowner', items: [{ name: 'Bathroom Mirror — Frameless 24×36"', qty: 1, price: 2199 }, { name: 'Brass Door Handle — Antique Gold', qty: 2, price: 525 }] },
  { id: 'ORD-20260310', date: '2026-03-10', status: 'delivered', total: 4098, paymentMethod: 'netbanking', buyerPhone: '+91 87654 32109', buyerName: 'Priya M.', buyerMode: 'homeowner', items: [{ name: 'Stanley 16-Piece Screwdriver Set', qty: 1, price: 1999 }, { name: 'Self-Tapping Screws — 100 pcs (M4×25)', qty: 2, price: 249 }, { name: 'Premium Paint Roller Kit (9")', qty: 1, price: 1599 }] },
  { id: 'ORD-20260305', date: '2026-03-05', status: 'placed', total: 6750, paymentMethod: 'upi', buyerPhone: '+91 77665 54433', buyerName: 'Amit K.', buyerMode: 'contractor', items: [{ name: 'Godrej 3-Bolt Deadbolt Lock', qty: 3, price: 1499 }, { name: 'M6 Hex Bolts — 50 pcs', qty: 2, price: 375 }] },
];

const DEMO_BUYER_NOTIFS = [
  { type: 'order_shipped', title: 'Order Shipped', message: 'ORD-20260401 has been shipped. Arriving in 2-3 days.', orderId: 'ORD-20260401', timestamp: '2026-04-02T10:30:00Z', read: false, targetRole: 'buyer' },
  { type: 'order_placed', title: 'Order Confirmed', message: 'ORD-20260401 has been placed successfully.', orderId: 'ORD-20260401', timestamp: '2026-04-01T14:00:00Z', read: true, targetRole: 'buyer' },
  { type: 'order_delivered', title: 'Order Delivered', message: 'ORD-20260325 has been delivered. Rate your experience!', orderId: 'ORD-20260325', timestamp: '2026-03-28T09:15:00Z', read: true, targetRole: 'buyer' },
  { type: 'order_shipped', title: 'Order Shipped', message: 'ORD-20260325 is on its way!', orderId: 'ORD-20260325', timestamp: '2026-03-26T11:00:00Z', read: true, targetRole: 'buyer' },
  { type: 'order_delivered', title: 'Order Delivered', message: 'ORD-20260310 has been delivered.', orderId: 'ORD-20260310', timestamp: '2026-03-13T16:00:00Z', read: true, targetRole: 'buyer' },
];

const DEMO_ADMIN_NOTIFS = [
  { type: 'new_order', title: 'New Order Received', message: 'ORD-20260401 placed by +91 98765 43210 — ₹11,348', orderId: 'ORD-20260401', timestamp: '2026-04-01T14:00:00Z', read: false, targetRole: 'admin' },
  { type: 'new_order', title: 'New Order Received', message: 'ORD-20260325 placed by +91 98765 43210 — ₹2,798', orderId: 'ORD-20260325', timestamp: '2026-03-25T09:00:00Z', read: true, targetRole: 'admin' },
  { type: 'order_delivered', title: 'Order Delivered', message: 'ORD-20260325 was delivered to customer.', orderId: 'ORD-20260325', timestamp: '2026-03-28T09:15:00Z', read: true, targetRole: 'admin' },
  { type: 'new_order', title: 'New Order Received', message: 'ORD-20260310 placed by +91 87654 32109 — ₹4,098', orderId: 'ORD-20260310', timestamp: '2026-03-10T12:00:00Z', read: true, targetRole: 'admin' },
];

export function AuthProvider({ children }) {
  const { addNotification, initForUser, clearForUser } = useNotifications();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState(ALL_DEMO_ORDERS);

  const _persist = useCallback((phone, updates) => {
    const existing = loadProfile(phone) || {};
    saveProfile(phone, { ...existing, ...updates });
  }, []);

  const login = useCallback((phone, mode = 'homeowner') => {
    const saved = loadProfile(phone) || {};
    const newUser = {
      phone,
      name: saved.name || '',
      email: saved.email || '',
      role: 'user',
      mode,
      addresses: saved.addresses || [],
      // legacy single address for compat
      address: (saved.addresses && saved.addresses[0]) || { line: '', city: '', state: '', pincode: '' },
      savedPayments: saved.savedPayments || [],
    };
    setUser(newUser);
    setOrders(DEMO_ORDERS);
    initForUser(phone, DEMO_BUYER_NOTIFS);
  }, [initForUser]);

  const adminLogin = useCallback((pin) => {
    if (pin !== ADMIN_PIN) return false;
    setUser({
      phone: 'admin',
      name: 'Store Admin',
      email: 'admin@mistriji.in',
      role: 'admin',
      mode: 'homeowner',
      addresses: [],
      address: { line: '', city: '', state: '', pincode: '' },
      savedPayments: [],
    });
    setOrders([]);
    initForUser('admin', DEMO_ADMIN_NOTIFS);
    return true;
  }, [initForUser]);

  const logout = useCallback(() => {
    clearForUser();
    setUser(null);
    setOrders([]);
  }, [clearForUser]);

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      _persist(prev.phone, { name: next.name, email: next.email });
      return next;
    });
  }, [_persist]);

  // Legacy single-address update (used by older components)
  const updateAddress = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const newAddr = { ...prev.address, ...patch };
      const next = { ...prev, address: newAddr };
      _persist(prev.phone, { addresses: next.addresses });
      return next;
    });
  }, [_persist]);

  // Multiple addresses
  const addAddress = useCallback((addr) => {
    setUser((prev) => {
      if (!prev) return prev;
      const id = Date.now().toString();
      const entry = { id, ...addr };
      const addresses = [...(prev.addresses || []), entry];
      const next = { ...prev, addresses, address: addresses[0] };
      _persist(prev.phone, { addresses });
      return next;
    });
  }, [_persist]);

  const editAddress = useCallback((id, patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const addresses = (prev.addresses || []).map((a) => a.id === id ? { ...a, ...patch } : a);
      const next = { ...prev, addresses, address: addresses[0] || prev.address };
      _persist(prev.phone, { addresses });
      return next;
    });
  }, [_persist]);

  const deleteAddress = useCallback((id) => {
    setUser((prev) => {
      if (!prev) return prev;
      const addresses = (prev.addresses || []).filter((a) => a.id !== id);
      const next = { ...prev, addresses, address: addresses[0] || { line: '', city: '', state: '', pincode: '' } };
      _persist(prev.phone, { addresses });
      return next;
    });
  }, [_persist]);

  const setUserMode = useCallback((mode) => {
    setUser((prev) => (prev ? { ...prev, mode } : prev));
  }, []);

  const addOrder = useCallback((order) => {
    setOrders((prev) => [order, ...prev]);
    setAllOrders((prev) => [{
      ...order,
      buyerPhone: user?.phone || 'Unknown',
      buyerName: user?.name || '',
      buyerMode: user?.mode || 'homeowner',
    }, ...prev]);
    addNotification({ type: 'order_placed', title: 'Order Confirmed', message: `${order.id} placed. Total: ₹${order.total.toLocaleString('en-IN')}`, orderId: order.id, targetRole: 'buyer' });
    addNotification({ type: 'new_order', title: 'New Order Received', message: `${order.id} — ₹${order.total.toLocaleString('en-IN')} (${order.items.length} item${order.items.length > 1 ? 's' : ''})`, orderId: order.id, targetRole: 'admin' });
  }, [addNotification, user]);

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    setAllOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    const titles = { placed: 'Order Placed', processing: 'Order Processing', shipped: 'Order Shipped', delivered: 'Order Delivered' };
    const buyerMsgs = { placed: `${orderId} confirmed.`, processing: `${orderId} is being prepared.`, shipped: `${orderId} shipped! Arriving in 2-3 days.`, delivered: `${orderId} delivered. Thank you!` };
    const adminMsgs = { placed: `${orderId} marked as placed.`, processing: `${orderId} now processing.`, shipped: `You marked ${orderId} as shipped.`, delivered: `${orderId} delivered to customer.` };
    const type = status === 'shipped' ? 'order_shipped' : status === 'delivered' ? 'order_delivered' : 'order_placed';
    addNotification({ type, title: titles[status] || 'Order Update', message: buyerMsgs[status] || `${orderId} → ${status}`, orderId, targetRole: 'buyer' });
    addNotification({ type, title: titles[status] || 'Order Updated', message: adminMsgs[status] || `${orderId} → ${status}`, orderId, targetRole: 'admin' });
  }, [addNotification]);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user, isLoggedIn: !!user, isAdmin, orders, allOrders,
      login, adminLogin, logout,
      updateProfile, updateAddress, addAddress, editAddress, deleteAddress,
      setUserMode, addOrder, updateOrderStatus,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
