/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, Category, CartItem, Order, StoreSettings, UserRole } from './types';
import { initialSettings, initialCategories, initialProducts } from './data/initialData';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { Banner } from './components/Banner';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { QRCodeModal } from './components/QRCodeModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { AdminDashboard } from './components/AdminDashboard';
import { DeliveryPanel } from './components/DeliveryPanel';
import { LoginScreen } from './components/LoginScreen';
import { RolePortalModal } from './components/RolePortalModal';
import { ShoppingBag, Search, MessageCircle } from 'lucide-react';

function getPathFromLocation(): string {
  const path = window.location.pathname;
  const hash = window.location.hash.replace('#', '/');
  if (path === '/admin' || hash === '/admin') return '/admin';
  if (path === '/delivery' || hash === '/delivery') return '/delivery';
  return '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(getPathFromLocation);
  
  // Auth State
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() => {
    return sessionStorage.getItem('vardha_admin_auth') === 'true';
  });
  const [isDeliveryAuth, setIsDeliveryAuth] = useState<boolean>(() => {
    return sessionStorage.getItem('vardha_delivery_auth') === 'true';
  });

  // Current active role based on URL
  const currentRole: UserRole =
    currentPath === '/admin' ? 'admin' : currentPath === '/delivery' ? 'delivery' : 'customer';

  // Backend state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');

  // Modal controls
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [qrOrderData, setQrOrderData] = useState<Partial<Order> | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [isRolePortalOpen, setIsRolePortalOpen] = useState(false);

  // Handle URL changes & back/forward button navigation
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(getPathFromLocation());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    loadStoreData();
  }, [currentRole]);

  const navigatePath = (path: string) => {
    if (path === '/admin') {
      window.history.pushState({}, '', '/admin');
      window.location.hash = 'admin';
    } else if (path === '/delivery') {
      window.history.pushState({}, '', '/delivery');
      window.location.hash = 'delivery';
    } else {
      window.history.pushState({}, '', '/');
      window.location.hash = '';
    }
    setCurrentPath(path);
  };

  const handleAdminLoginSuccess = () => {
    sessionStorage.setItem('vardha_admin_auth', 'true');
    setIsAdminAuth(true);
  };

  const handleDeliveryLoginSuccess = () => {
    sessionStorage.setItem('vardha_delivery_auth', 'true');
    setIsDeliveryAuth(true);
  };

  const handleLogout = () => {
    if (currentRole === 'admin') {
      sessionStorage.removeItem('vardha_admin_auth');
      setIsAdminAuth(false);
    } else if (currentRole === 'delivery') {
      sessionStorage.removeItem('vardha_delivery_auth');
      setIsDeliveryAuth(false);
    }
    navigatePath('/');
  };

  const loadStoreData = async () => {
    try {
      setIsLoading(true);
      const [prods, cats, sets] = await Promise.all([
        api.getProducts(currentRole),
        api.getCategories(),
        api.getSettings(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setSettings(sets);
    } catch (err) {
      console.warn('API connection failed, using fallback initial data:', err);
      // Fallback to local data
      setProducts(currentRole === 'customer' ? initialProducts.filter(p => p.active) : initialProducts);
      setCategories(initialCategories);
      setSettings(initialSettings);
    } finally {
      setIsLoading(false);
    }
  };

  // Cart actions
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) => (item.product.id === productId ? { ...item, quantity: newQuantity } : item))
      );
    }
  };

  const handleClearCart = () => setCart([]);

  const getQuantityInCart = (productId: string) => {
    return cart.find((item) => item.product.id === productId)?.quantity || 0;
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filtering products for Customer App
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.subcategory.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategoryId === 'all' || product.categoryId === selectedCategoryId;

    const matchesSubcategory =
      selectedSubcategory === 'all' || product.subcategory === selectedSubcategory;

    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col selection:bg-emerald-200 selection:text-emerald-900">
      {/* Top Navbar Header */}
      <Navbar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentRole={currentRole}
        onNavigatePath={navigatePath}
        onLogout={handleLogout}
        settings={settings}
      />

      {/* 1. CUSTOMER APP VIEW (`/`) */}
      {currentRole === 'customer' && (
        <main className="flex-1 pb-24">
          {/* Promotional Banner */}
          <Banner settings={settings} />

          {/* Category Filter Chips */}
          <CategoryFilter
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(catId) => {
              setSelectedCategoryId(catId);
              setSelectedSubcategory('all');
            }}
            selectedSubcategory={selectedSubcategory}
            onSelectSubcategory={setSelectedSubcategory}
            totalActiveCount={products.length}
          />

          {/* Product Grid Section */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 font-serif">
                  {selectedCategoryId === 'all'
                    ? 'Fresh Produce in Vadavalli'
                    : categories.find((c) => c.id === selectedCategoryId)?.name}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Showing {filteredProducts.length} active items • Price in ₹
                </p>
              </div>

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-emerald-700 font-bold hover:underline"
                >
                  Clear Search
                </button>
              )}
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 py-12">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 h-64 animate-pulse space-y-3">
                    <div className="bg-slate-200 aspect-square rounded-xl" />
                    <div className="bg-slate-200 h-4 rounded w-3/4" />
                    <div className="bg-slate-200 h-4 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3 max-w-md mx-auto my-8">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-serif">No products found</h3>
                <p className="text-xs text-slate-500">
                  Try adjusting your search terms or select a different category.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryId('all');
                    setSelectedSubcategory('all');
                  }}
                  className="mt-2 bg-emerald-600 text-white font-bold text-xs px-5 py-2.5 rounded-full shadow-md"
                >
                  Show All Produce
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    quantityInCart={getQuantityInCart(product.id)}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                    onSelectProduct={setSelectedProduct}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Floating Cart Bar on Mobile */}
          {cartCount > 0 && (
            <div className="fixed bottom-4 left-4 right-4 z-30 md:hidden animate-bounce-short">
              <button
                onClick={() => setIsCartOpen(true)}
                className="w-full bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white font-bold flex items-center justify-center text-sm shadow">
                    {cartCount}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-300">View Cart & Place Order</p>
                    <p className="text-base font-bold text-white">₹{cartTotal}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-xs bg-emerald-600 px-3 py-1.5 rounded-xl text-white">
                  <span>Checkout</span>
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </button>
            </div>
          )}

          {/* Floating WhatsApp Action Button */}
          <a
            href="https://wa.me/919600029246?text=Hello%20Vardha%2C%20I%20would%20like%20to%20place%20an%20order."
            target="_blank"
            rel="noopener noreferrer"
            title="Chat or Order on WhatsApp (919600029246)"
            className="fixed bottom-20 right-5 z-40 bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center gap-2 group transition-all duration-200 hover:scale-110 border-2 border-white"
          >
            <MessageCircle className="w-6 h-6 fill-current" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out text-xs font-bold pr-1">
              Order on WhatsApp (919600029246)
            </span>
          </a>
        </main>
      )}

      {/* 2. ADMIN DASHBOARD VIEW (`/admin`) */}
      {currentRole === 'admin' && (
        <main className="flex-1">
          {!isAdminAuth ? (
            <LoginScreen
              role="admin"
              onLoginSuccess={handleAdminLoginSuccess}
              onNavigateCustomer={() => navigatePath('/')}
            />
          ) : (
            <AdminDashboard settings={settings} onRefreshData={loadStoreData} />
          )}
        </main>
      )}

      {/* 3. DELIVERY EXECUTIVE PANEL VIEW (`/delivery`) */}
      {currentRole === 'delivery' && (
        <main className="flex-1">
          {!isDeliveryAuth ? (
            <LoginScreen
              role="delivery"
              onLoginSuccess={handleDeliveryLoginSuccess}
              onNavigateCustomer={() => navigatePath('/')}
            />
          ) : (
            <DeliveryPanel onRefreshData={loadStoreData} />
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-white font-serif text-lg font-bold">
            <span className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white text-xs font-sans">
              V
            </span>
            <span>Vardha Fresh Delivery</span>
          </div>

          <p className="max-w-md mx-auto text-slate-400 leading-relaxed">
            Sourced daily from farmers in Coimbatore and delivered fresh to households in <strong>Vadavalli, Coimbatore (641041)</strong>.
          </p>

          <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 pt-2">
            <span>© {new Date().getFullYear()} Vardha Fresh Foods.</span>
            <span>•</span>
            <a
              href="https://wa.me/919600029246?text=Hello%20Vardha%2C%20I%20would%20like%20to%20place%20an%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
            >
              WhatsApp: 919600029246
            </a>
            <span>•</span>
            <button
              onClick={() => setIsRolePortalOpen(true)}
              className="text-slate-400 hover:text-white transition-colors underline"
            >
              Staff & Partner Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        quantityInCart={selectedProduct ? getQuantityInCart(selectedProduct.id) : 0}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        settings={settings}
        onOrderPlacedSuccess={(order) => setConfirmedOrder(order)}
        onOpenQRModal={(orderData) => setQrOrderData(orderData)}
      />

      {/* QR Code Payment Scan Modal */}
      <QRCodeModal
        orderData={qrOrderData}
        settings={settings}
        onClose={() => setQrOrderData(null)}
        onSuccess={(completedOrder) => setConfirmedOrder(completedOrder)}
        onClearCart={handleClearCart}
      />

      {/* Order Confirmation Modal */}
      <OrderConfirmationModal
        order={confirmedOrder}
        settings={settings}
        onClose={() => setConfirmedOrder(null)}
      />

      {/* Portal Role Switcher Modal */}
      <RolePortalModal
        isOpen={isRolePortalOpen}
        onClose={() => setIsRolePortalOpen(false)}
        currentPath={currentPath}
        onNavigatePath={navigatePath}
      />
    </div>
  );
}
