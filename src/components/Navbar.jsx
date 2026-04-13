import { useState, useRef, useEffect, useMemo } from 'react';
import { ShoppingCart, Wrench, Search, X, ArrowRight, Menu, User, Languages, Bell, Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useInventory } from '../context/InventoryContext';
import { useNotifications } from '../context/NotificationContext';
import { categories } from '../data/products';
import { fuzzySearch, fuzzyFilterCategories } from '../utils/fuzzySearch';

const NOTIF_ICONS = {
  order_placed: Package,
  order_shipped: Truck,
  order_delivered: CheckCircle2,
  new_order: Package,
};
const NOTIF_COLORS = {
  order_placed: 'text-brand-500 bg-brand-50',
  order_shipped: 'text-blue-500 bg-blue-50',
  order_delivered: 'text-green-500 bg-green-50',
  new_order: 'text-amber-500 bg-amber-50',
};

function timeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Navbar({ searchQuery, onSearchChange, onToggleSidebar, onNavigate }) {
  const { totalItems, toggleCart } = useCart();
  const { isLoggedIn, isAdmin } = useAuth();
  const { lang, toggleLang, t } = useLang();
  const { inventory } = useInventory();
  const { notifications, markRead, markAllRead } = useNotifications();

  // Show only notifications relevant to the current user's role, already sorted newest-first
  const visibleNotifications = notifications.filter((n) => {
    if (!n.targetRole || n.targetRole === 'all') return true;
    return isAdmin ? n.targetRole === 'admin' : n.targetRole === 'buyer';
  });
  const visibleUnreadCount = visibleNotifications.filter((n) => !n.read).length;
  const [isFocused, setIsFocused] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const wrapperRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return { products: [], categories: [] };
    const matchedProducts = fuzzySearch(searchQuery, inventory, ['name', 'category'], 6);
    const matchedCategories = fuzzyFilterCategories(searchQuery, categories, 3);
    return { products: matchedProducts, categories: matchedCategories };
  }, [searchQuery]);

  const showDropdown =
    isFocused &&
    searchQuery.trim().length > 0 &&
    (suggestions.products.length > 0 || suggestions.categories.length > 0);

  const handleSelectProduct = (name) => { onSearchChange(name); setIsFocused(false); };
  const handleSelectCategory = (cat) => { onSearchChange(cat); setIsFocused(false); };

  return (
    <header className="sticky top-0 z-40 bg-gray-900 shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
        {/* Hamburger */}
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Logo */}
        <button onClick={() => onNavigate('home')} className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500">
            <Wrench className="h-5 w-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold leading-tight text-white">{t('brandName')}</h1>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              {t('brandSub')}
            </p>
          </div>
        </button>

        {/* Search */}
        <div
          ref={wrapperRef}
          className="relative mx-2 flex max-w-lg flex-1 items-center sm:mx-6"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2.5 pl-10 pr-9 text-sm text-white placeholder-gray-400 transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            {searchQuery && (
              <button onClick={() => onSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="fixed left-2 right-2 top-[68px] z-50 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl sm:absolute sm:left-0 sm:right-0 sm:top-full sm:mt-1.5">
              {suggestions.categories.length > 0 && (
                <div className="border-b border-gray-100 px-3 py-2">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{t('categories')}</p>
                  {suggestions.categories.map((cat) => (
                    <button key={cat} onClick={() => handleSelectCategory(cat)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-gray-700 transition hover:bg-brand-50 hover:text-brand-700">
                      <ArrowRight className="h-3 w-3 text-gray-400" /> {cat}
                    </button>
                  ))}
                </div>
              )}
              {suggestions.products.length > 0 && (
                <div className="px-3 py-2">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{t('productsLabel')}</p>
                  {suggestions.products.map((p) => (
                    <button key={p.id} onClick={() => handleSelectProduct(p.name)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-gray-50">
                      <img src={p.image} alt={p.name} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {/* Lang toggle */}
          <button
            onClick={toggleLang}
            className="hidden items-center gap-1 rounded-lg bg-gray-800 px-2.5 py-2 text-xs font-semibold text-gray-300 transition hover:bg-gray-700 hover:text-white sm:flex"
          >
            <Languages className="h-4 w-4" />
            {lang === 'en' ? 'हि' : 'En'}
          </button>

          {/* Notifications */}
          {isLoggedIn && (
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setShowNotifs((o) => !o)}
                className="relative rounded-lg bg-gray-800 p-2 text-gray-300 transition hover:bg-gray-700 hover:text-white"
              >
                <Bell className="h-5 w-5" />
                {visibleUnreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {visibleUnreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="fixed right-2 top-[68px] z-50 w-[calc(100vw-1rem)] max-w-sm overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                    {visibleUnreadCount > 0 && (
                      <button
                        onClick={() => markAllRead()}
                        className="text-xs font-medium text-brand-600 hover:text-brand-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {visibleNotifications.length === 0 ? (
                      <div className="px-4 py-8 text-center">
                        <Bell className="mx-auto mb-2 h-8 w-8 text-gray-200" />
                        <p className="text-sm text-gray-400">No notifications yet</p>
                      </div>
                    ) : (
                      visibleNotifications.slice(0, 20).map((n) => {
                        const Icon = NOTIF_ICONS[n.type] || Clock;
                        const color = NOTIF_COLORS[n.type] || 'text-gray-500 bg-gray-50';
                        return (
                          <button
                            key={n.id}
                            onClick={() => markRead(n.id)}
                            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-gray-50 ${
                              !n.read ? 'bg-brand-50/30' : ''
                            }`}
                          >
                            <div className={`mt-0.5 shrink-0 rounded-lg p-2 ${color}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className={`text-sm ${!n.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                  {n.title}
                                </p>
                                {!n.read && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{n.message}</p>
                              <p className="mt-1 text-[11px] text-gray-400">{timeAgo(n.timestamp)}</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User */}
          {isLoggedIn ? (
            isAdmin ? (
              <button
                onClick={() => onNavigate('admin')}
                className="hidden items-center gap-1 rounded-lg bg-red-600/20 px-2.5 py-2 text-xs font-bold text-red-400 transition hover:bg-red-600/30 sm:flex"
              >
                Admin
              </button>
            ) : (
              <button
                onClick={() => onNavigate('profile')}
                className="rounded-lg bg-gray-800 p-2 text-gray-300 transition hover:bg-gray-700 hover:text-white"
              >
                <User className="h-5 w-5" />
              </button>
            )
          ) : (
            <button
              onClick={() => onNavigate('login')}
              className="hidden rounded-lg bg-gray-800 px-3 py-2 text-xs font-semibold text-gray-300 transition hover:bg-gray-700 hover:text-white sm:block"
            >
              {t('login')}
            </button>
          )}

          {/* Cart */}
          <button
            onClick={toggleCart}
            className="relative rounded-lg bg-gray-800 p-2.5 text-gray-300 transition hover:bg-gray-700 hover:text-white"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
