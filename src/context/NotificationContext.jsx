import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const NotificationContext = createContext(null);

function loadFromStorage(phone) {
  try {
    const raw = localStorage.getItem(`mj_notifs_${phone}`);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveToStorage(phone, notifs) {
  try {
    localStorage.setItem(`mj_notifs_${phone}`, JSON.stringify(notifs));
  } catch {}
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [userPhone, setUserPhone] = useState(null);
  const skipSave = useRef(true);

  // Persist whenever notifications change, after initial load
  useEffect(() => {
    if (skipSave.current || !userPhone) return;
    saveToStorage(userPhone, notifications);
  }, [notifications, userPhone]);

  // Called by AuthContext on login — loads saved notifs and merges with demo ones
  const initForUser = useCallback((phone, demoNotifs = []) => {
    setUserPhone(phone);
    const saved = loadFromStorage(phone);
    const merged = [...saved];
    const seenKeys = new Set(saved.map((n) => `${n.type}_${n.orderId || ''}_${n.timestamp}`));
    demoNotifs.forEach((n) => {
      const key = `${n.type}_${n.orderId || ''}_${n.timestamp}`;
      if (!seenKeys.has(key)) merged.push({ ...n, id: Date.now() + Math.random() });
    });
    merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    skipSave.current = true;
    setNotifications(merged);
    // Allow saves after initial load
    setTimeout(() => { skipSave.current = false; }, 0);
  }, []);

  const clearForUser = useCallback(() => {
    setUserPhone(null);
    setNotifications([]);
    skipSave.current = true;
  }, []);

  const addNotification = useCallback((notification) => {
    const entry = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      read: false,
      targetRole: 'all',
      ...notification,
    };

    // Admin-targeted notifications are always written directly to admin's
    // localStorage so they survive across login sessions (e.g. buyer submits
    // a support ticket → admin sees it when they next open the bell).
    if (entry.targetRole === 'admin') {
      try {
        const existing = JSON.parse(localStorage.getItem('mj_notifs_admin') || '[]');
        const updated = [entry, ...existing].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        localStorage.setItem('mj_notifs_admin', JSON.stringify(updated));
      } catch {}
    }

    setNotifications((prev) => {
      const next = [entry, ...prev];
      next.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return next;
    });
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markRead,
        markAllRead,
        clearAll,
        initForUser,
        clearForUser,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
