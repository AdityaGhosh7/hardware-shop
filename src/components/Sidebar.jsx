import {
  Home,
  User,
  Package,
  LogIn,
  LogOut,
  Languages,
  X,
  HardHat,
  Hammer,
  ShieldCheck,
  LayoutDashboard,
  HeadphonesIcon,
  FileText,
  LayoutGrid,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function Sidebar({ isOpen, onClose, currentPage, onNavigate }) {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const { lang, toggleLang, t } = useLang();

  const nav = (page) => {
    onNavigate(page);
    onClose();
  };

  const links = [
    { id: 'home', icon: Home, label: t('home') },
    { id: 'categories', icon: LayoutGrid, label: 'Browse Categories' },
    ...(isLoggedIn && !isAdmin
      ? [
          { id: 'profile', icon: User, label: t('profile') },
          { id: 'orders', icon: Package, label: t('orders') },
        ]
      : []),
    ...(isAdmin
      ? [{ id: 'admin', icon: LayoutDashboard, label: 'Admin Dashboard' }]
      : []),
    { id: 'support', icon: HeadphonesIcon, label: 'Support' },
    { id: 'terms', icon: FileText, label: 'Terms & Conditions' },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-72 flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <span className="text-lg font-bold text-gray-900">{t('brandName')}</span>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoggedIn && (
          <div className="border-b px-5 py-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isAdmin ? 'bg-red-100 text-red-600' : 'bg-brand-100 text-brand-600'}`}>
                {isAdmin ? <ShieldCheck className="h-5 w-5" /> : <User className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {user.name || user.phone}
                </p>
                {isAdmin ? (
                  <span className="text-xs font-semibold text-red-500">Admin</span>
                ) : (
                  <div className="flex items-center gap-1">
                    {user.mode === 'contractor' ? (
                      <Hammer className="h-3 w-3 text-brand-500" />
                    ) : (
                      <HardHat className="h-3 w-3 text-brand-500" />
                    )}
                    <span className="text-xs text-gray-500">
                      {user.mode === 'contractor' ? t('contractor') : t('homeOwner')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 space-y-1 px-3 py-4">
          {links.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => nav(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                currentPage === id
                  ? id === 'admin'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>

        <div className="border-t px-3 py-4 space-y-1">
          <button
            onClick={toggleLang}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
          >
            <Languages className="h-5 w-5" />
            <span>{t('language')}:</span>
            <span className="ml-auto rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold">
              {lang === 'en' ? t('hindi') : t('english')}
            </span>
          </button>

          {isLoggedIn ? (
            <button
              onClick={() => { logout(); nav('home'); }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-5 w-5" />
              {t('logout')}
            </button>
          ) : (
            <button
              onClick={() => nav('login')}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-600 transition hover:bg-brand-50"
            >
              <LogIn className="h-5 w-5" />
              {t('login')}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
