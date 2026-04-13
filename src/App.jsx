import { useState, useMemo, useCallback } from 'react';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LangProvider, useLang } from './context/LangContext';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CategoryFilter from './components/CategoryFilter';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import ProductModal from './components/ProductModal';
import Sidebar from './components/Sidebar';
import LoginPage from './components/LoginPage';
import ProfilePage from './components/ProfilePage';
import OrdersPage from './components/OrdersPage';
import CheckoutPage from './components/CheckoutPage';
import AdminPage from './components/AdminPage';
import SupportPage from './components/SupportPage';
import TermsPage from './components/TermsPage';
import CategoriesPage from './components/CategoriesPage';
import Footer from './components/Footer';
import { fuzzySearch } from './utils/fuzzySearch';

function HomePage({ searchQuery, onSelectProduct, activeCategory, onCategoryChange, onBrowseCategories }) {
  const { t } = useLang();
  const { inventory } = useInventory();

  const filteredProducts = useMemo(() => {
    let pool = inventory;
    if (activeCategory !== 'All') pool = pool.filter((p) => p.category === activeCategory);
    if (searchQuery.trim()) return fuzzySearch(searchQuery, pool, ['name', 'category'], pool.length, 15);
    return pool;
  }, [activeCategory, searchQuery, inventory]);

  return (
    <>
      <Hero onBrowseCategories={onBrowseCategories} />
      <main id="products" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {activeCategory === 'All' ? t('allProducts') : activeCategory}
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? t('productAvailable') : t('productsAvailable')}
            </p>
          </div>
        </div>
        <CategoryFilter active={activeCategory} onChange={onCategoryChange} />
        <div className="mt-6">
          <ProductGrid products={filteredProducts} onSelectProduct={onSelectProduct} />
        </div>
      </main>
    </>
  );
}

function Shop() {
  const { isLoggedIn, isAdmin } = useAuth();
  const [page, setPage] = useState(() => (isLoggedIn ? 'home' : 'login'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const navigate = useCallback((p) => {
    if (p === 'admin' && !isAdmin) return;
    if ((p === 'profile' || p === 'orders' || p === 'checkout') && !isLoggedIn) {
      setPage('login');
    } else {
      setPage(p);
    }
    setSidebarOpen(false);
    window.scrollTo(0, 0);
  }, [isLoggedIn, isAdmin]);

  const handleSelectProduct = useCallback((product) => setSelectedProduct(product), []);

  const handleCheckout = useCallback(() => {
    setPage(isLoggedIn ? 'checkout' : 'login');
  }, [isLoggedIn]);

  const handleLoginSuccess = useCallback((returnTo = 'home') => {
    setPage(returnTo);
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <LoginPage onSuccess={() => handleLoginSuccess('home')} />;
      case 'profile':
        return isLoggedIn ? <ProfilePage onNavigate={navigate} /> : <LoginPage onSuccess={() => handleLoginSuccess('profile')} />;
      case 'orders':
        return isLoggedIn ? <OrdersPage /> : <LoginPage onSuccess={() => handleLoginSuccess('orders')} />;
      case 'checkout':
        return isLoggedIn
          ? <CheckoutPage onSuccess={() => setPage('home')} onBack={() => setPage('home')} />
          : <LoginPage onSuccess={() => handleLoginSuccess('checkout')} />;
      case 'admin':
        return isAdmin ? <AdminPage /> : <LoginPage onSuccess={() => setPage('home')} />;
      case 'support':
        return <SupportPage onNavigate={navigate} />;
      case 'terms':
        return <TermsPage onNavigate={navigate} />;
      case 'categories':
        return (
          <CategoriesPage
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setPage('home');
              window.scrollTo(0, 0);
            }}
          />
        );
      default:
        return (
          <HomePage
            searchQuery={searchQuery}
            onSelectProduct={handleSelectProduct}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onBrowseCategories={() => navigate('categories')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentPage={page}
        onNavigate={navigate}
      />

      <div className="flex min-h-screen flex-col">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={(q) => { setSearchQuery(q); if (q) setActiveCategory('All'); if (page !== 'home') setPage('home'); }}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onNavigate={navigate}
        />

        <div className="flex-1">
          {renderPage()}
        </div>

        <Footer onNavigate={navigate} />
        <CartDrawer onCheckout={handleCheckout} />
        {selectedProduct && (
          <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <NotificationProvider>
        <AuthProvider>
          <InventoryProvider>
            <CartProvider>
              <Shop />
            </CartProvider>
          </InventoryProvider>
        </AuthProvider>
      </NotificationProvider>
    </LangProvider>
  );
}
