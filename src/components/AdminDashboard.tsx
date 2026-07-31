import React, { useState, useEffect } from 'react';
import {
  Product,
  Category,
  Order,
  StoreSettings,
  Customer,
  DeliveryPartner,
  DashboardStats,
} from '../types';
import {
  Package,
  Layers,
  ShoppingBag,
  CreditCard,
  Users,
  Settings,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Search,
  CheckCircle,
  XCircle,
  DollarSign,
  TrendingUp,
  MessageSquare,
  QrCode,
  Shield,
  Key,
  Truck,
  FileText,
  AlertCircle,
  Percent,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { api } from '../services/api';
import { CSVImportModal } from './CSVImportModal';
import { generateWhatsAppOrderMessage, openWhatsApp } from '../utils/whatsapp';

interface AdminDashboardProps {
  settings: StoreSettings;
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ settings, onRefreshData }) => {
  // Admin PIN Gate
  const [pinInput, setPinInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinError, setPinError] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'orders' | 'payments' | 'customers' | 'settings'>('products');

  // State Data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Modals
  const [searchProduct, setSearchProduct] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'out_of_stock'>('all');
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);

  // Edit / Add Product Modal
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  // Bulk Price Modal
  const [isBulkPriceModalOpen, setIsBulkPriceModalOpen] = useState(false);
  const [bulkPriceCat, setBulkPriceCat] = useState('all');
  const [bulkPercentage, setBulkPercentage] = useState('');
  const [bulkFlat, setBulkFlat] = useState('');

  // Category Edit Modal
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Store Settings Form
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const [settingsSaveMsg, setSettingsSaveMsg] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      const [prods, cats, ords, custs, dps, st] = await Promise.all([
        api.getProducts('admin'),
        api.getCategories(),
        api.getOrders(),
        api.getCustomers(),
        api.getDeliveryPartners(),
        api.getStats(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setCustomers(custs);
      setDeliveryPartners(dps);
      setStats(st);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === (settings.adminPin || '1234')) {
      setIsAuthenticated(true);
      setPinError('');
    } else {
      setPinError('Incorrect Admin PIN. Default PIN is 1234');
    }
  };

  // Product Actions
  const handleToggleActive = async (product: Product) => {
    try {
      const updated = await api.updateProduct(product.id, { active: !product.active });
      setProducts(products.map(p => (p.id === product.id ? updated : p)));
      onRefreshData();
    } catch (err) {
      alert('Failed to update product status');
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      const updated = await api.updateProduct(product.id, { isStock: !product.isStock });
      setProducts(products.map(p => (p.id === product.id ? updated : p)));
      onRefreshData();
    } catch (err) {
      alert('Failed to update stock status');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
      onRefreshData();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return;

    try {
      if (editingProduct.id) {
        const updated = await api.updateProduct(editingProduct.id, editingProduct);
        setProducts(products.map(p => (p.id === editingProduct.id ? updated : p)));
      } else {
        const created = await api.createProduct(editingProduct);
        setProducts([created, ...products]);
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      onRefreshData();
    } catch (err) {
      alert('Error saving product');
    }
  };

  const handleApplyBulkPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.bulkPriceUpdate({
        categoryId: bulkPriceCat === 'all' ? undefined : bulkPriceCat,
        percentageChange: bulkPercentage ? Number(bulkPercentage) : undefined,
        flatChange: bulkFlat ? Number(bulkFlat) : undefined,
        roundToNearest: true,
      });
      setIsBulkPriceModalOpen(false);
      setBulkPercentage('');
      setBulkFlat('');
      loadAllData();
      onRefreshData();
    } catch (err) {
      alert('Failed to apply bulk price update');
    }
  };

  // Order Actions
  const handleUpdateOrderStatus = async (orderId: string, orderStatus: string, paymentStatus?: string) => {
    try {
      const updated = await api.updateOrderStatus(orderId, { orderStatus, paymentStatus });
      setOrders(orders.map(o => (o.id === orderId ? updated : o)));
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  const handleAssignDeliveryPartner = async (orderId: string, dpId: string) => {
    const dp = deliveryPartners.find(d => d.id === dpId);
    try {
      const updated = await api.updateOrderStatus(orderId, {
        deliveryPartnerId: dpId,
        deliveryPartnerName: dp?.name,
      });
      setOrders(orders.map(o => (o.id === orderId ? updated : o)));
    } catch (err) {
      alert('Failed to assign delivery partner');
    }
  };

  // Category Actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;

    try {
      if (editingCategory.id) {
        const updated = await api.updateCategory(editingCategory.id, editingCategory);
        setCategories(categories.map(c => (c.id === editingCategory.id ? updated : c)));
      } else {
        const created = await api.createCategory(editingCategory);
        setCategories([...categories, created]);
      }
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      alert('Error saving category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure? Products under this category should be reassigned.')) return;
    try {
      await api.deleteCategory(id);
      setCategories(categories.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  // Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await api.updateSettings(settingsForm);
      setSettingsSaveMsg('Store settings saved successfully!');
      setTimeout(() => setSettingsSaveMsg(''), 3000);
      onRefreshData();
    } catch (err) {
      alert('Failed to save settings');
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
      p.categoryName.toLowerCase().includes(searchProduct.toLowerCase());
    const matchesCat = filterCategory === 'all' || p.categoryId === filterCategory;
    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'active'
        ? p.active
        : filterStatus === 'inactive'
        ? !p.active
        : !p.isStock;
    return matchesSearch && matchesCat && matchesStatus;
  });

  // PIN Gate Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-200 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-inner">
            <Shield className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900 font-serif">Vardha Admin Portal</h2>
            <p className="text-xs text-slate-500 mt-1">Enter your secret 4-digit PIN to access backend management.</p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              maxLength={6}
              autoFocus
              placeholder="Enter PIN (Default: 1234)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full text-center text-2xl tracking-[0.5em] py-3.5 bg-slate-50 border border-slate-300 rounded-2xl font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            {pinError && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Key className="w-4 h-4 text-amber-400" />
              <span>Unlock Admin Dashboard</span>
            </button>
          </form>

          <p className="text-[11px] text-slate-400">Default PIN is <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-700">1234</code>. You can change it anytime in Store Settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Overview Metric Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Products</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalProducts}</p>
            <p className="text-[11px] text-slate-500">{stats.activeProducts} active • {stats.inactiveProducts} hidden</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Active Products</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.activeProducts}</p>
            <p className="text-[11px] text-slate-500">Live on Storefront</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Orders</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
            <p className="text-[11px] text-amber-700 font-medium">{stats.pendingOrders} pending</p>
          </div>

          <div className="bg-emerald-700 p-4 rounded-xl border border-emerald-800 text-white shadow-xs space-y-1">
            <p className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider">Total Revenue</p>
            <p className="text-2xl font-bold text-white">₹{stats.totalRevenue}</p>
            <p className="text-[11px] text-emerald-100">Completed Orders</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today's Sales</p>
            <p className="text-2xl font-bold text-slate-900">₹{stats.todayRevenue}</p>
            <p className="text-[11px] text-slate-500">{stats.todayOrdersCount} orders today</p>
          </div>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
            activeTab === 'products'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Package className="w-4 h-4 text-emerald-400" />
          <span>Product Management</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
            activeTab === 'categories'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Categories & Subcategories</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border relative ${
            activeTab === 'orders'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShoppingBag className="w-4 h-4 text-blue-400" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
            activeTab === 'payments'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span>Payment Records & QR</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
            activeTab === 'customers'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4 text-purple-400" />
          <span>Customers</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
            activeTab === 'settings'
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Store Settings</span>
        </button>
      </div>

      {/* TAB 1: PRODUCT MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {/* Action Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
              <button
                onClick={() => setIsCsvModalOpen(true)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Bulk CSV Upload</span>
              </button>

              <button
                onClick={() => setIsBulkPriceModalOpen(true)}
                className="px-3.5 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Percent className="w-3.5 h-3.5" />
                <span>Bulk Price Change</span>
              </button>

              <button
                onClick={() => {
                  setEditingProduct({
                    name: '',
                    categoryId: categories[0]?.id || 'cat-veg',
                    categoryName: categories[0]?.name || 'Fresh Vegetables',
                    subcategory: categories[0]?.subcategories[0] || 'Daily Veggies',
                    price: 20,
                    unit: '1 kg',
                    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600',
                    description: '',
                    isStock: true,
                    active: true,
                  });
                  setIsProductModalOpen(true);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>
          </div>

          {/* Product Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 font-bold text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price (₹)</th>
                    <th className="p-3">Unit</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">App Visibility</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-medium">
                        No products match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{product.name}</p>
                              <p className="text-[10px] text-slate-400 truncate max-w-xs">{product.description || 'No description'}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-slate-600">
                          <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-[11px]">
                            {product.categoryName}
                          </span>
                        </td>

                        <td className="p-3 font-black text-slate-900 text-sm">
                          ₹{product.price}
                        </td>

                        <td className="p-3 text-slate-500">
                          {product.unit}
                        </td>

                        <td className="p-3">
                          <button
                            onClick={() => handleToggleStock(product)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                              product.isStock
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {product.isStock ? 'In Stock ✓' : 'Out of Stock ✕'}
                          </button>
                        </td>

                        <td className="p-3">
                          <button
                            onClick={() => handleToggleActive(product)}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                              product.active
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {product.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{product.active ? 'Active (Visible)' : 'Deactivated'}</span>
                          </button>
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setEditingProduct(product);
                                setIsProductModalOpen(true);
                              }}
                              className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Edit product"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORY & SUBCATEGORY MANAGER */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-extrabold text-slate-900 font-serif">Categories & Subcategories</h3>
              <p className="text-xs text-slate-500">Organize fruits and vegetables sections in customer app.</p>
            </div>
            <button
              onClick={() => {
                setEditingCategory({ name: '', subcategories: ['Subcategory 1'] });
                setIsCategoryModalOpen(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-slate-900">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setIsCategoryModalOpen(true);
                      }}
                      className="p-1 text-slate-500 hover:text-emerald-700"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Subcategories</p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subcategories.map((sub, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-slate-900 font-serif">Customer Orders ({orders.length})</h3>
              <p className="text-xs text-slate-500">Manage order statuses and delivery partner dispatch for Vadavalli.</p>
            </div>
            <button
              onClick={loadAllData}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
                No orders received yet.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-base">#{order.orderNumber}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          order.orderStatus === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.orderStatus === 'out_for_delivery'
                            ? 'bg-blue-100 text-blue-800 animate-pulse'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          order.paymentStatus === 'completed'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}>
                          {order.paymentMethod.toUpperCase()} • {order.paymentStatus.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const msg = generateWhatsAppOrderMessage(order, settings);
                          openWhatsApp(order.customerPhone, msg);
                        }}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp Customer</span>
                      </button>

                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-1.5 bg-slate-100 font-bold text-xs rounded-lg border border-slate-300"
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer & Items Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-400 uppercase text-[10px]">Customer Info</p>
                      <p className="font-bold text-slate-900">{order.customerName}</p>
                      <p className="text-slate-600">📱 {order.customerPhone}</p>
                      <p className="text-slate-600 mt-1">📍 {order.deliveryAddress}</p>
                      {order.landmark && <p className="text-slate-400">Landmark: {order.landmark}</p>}
                    </div>

                    <div>
                      <p className="font-bold text-slate-400 uppercase text-[10px]">Ordered Produce Items</p>
                      <div className="space-y-1 mt-1">
                        {order.items.map((it, idx) => (
                          <p key={idx} className="font-semibold text-slate-800">
                            {it.quantity}x {it.productName} ({it.unit}) = ₹{it.itemTotal}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="font-bold text-slate-400 uppercase text-[10px]">Bill Summary</p>
                        <p className="text-lg font-black text-emerald-800">₹{order.totalAmount}</p>
                        {order.txnReference && <p className="text-[10px] font-mono text-slate-500">Ref: {order.txnReference}</p>}
                      </div>

                      <div>
                        <p className="font-bold text-slate-400 uppercase text-[10px]">Assign Delivery Partner</p>
                        <select
                          value={order.deliveryPartnerId || ''}
                          onChange={(e) => handleAssignDeliveryPartner(order.id, e.target.value)}
                          className="w-full mt-1 p-1.5 bg-slate-50 border rounded text-xs font-semibold"
                        >
                          <option value="">Unassigned</option>
                          {deliveryPartners.map(dp => (
                            <option key={dp.id} value={dp.id}>{dp.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENTS & QR CODE SETTINGS */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-900 text-lg font-serif">QR Code Payment Configuration</h3>
            <p className="text-xs text-slate-500">
              Configure your store UPI ID and QR code image shown to customers at checkout.
            </p>

            <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">UPI ID (VPA)</label>
                <input
                  type="text"
                  value={settingsForm.upiId}
                  onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold font-mono"
                  placeholder="vardhadelivery@upi"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Merchant / Account Name</label>
                <input
                  type="text"
                  value={settingsForm.merchantName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, merchantName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  placeholder="Vardha Fresh Delivery"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">QR Code Image URL</label>
                <input
                  type="url"
                  value={settingsForm.qrImageUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, qrImageUrl: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md text-xs"
                >
                  Save QR Settings
                </button>
              </div>
            </form>

            {settingsSaveMsg && (
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                {settingsSaveMsg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOMERS */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 font-bold text-slate-900 font-serif">
            Vadavalli Customer Directory ({customers.length})
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 font-bold text-slate-700">
                <tr>
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Address</th>
                  <th className="p-3">Total Orders</th>
                  <th className="p-3">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-bold text-slate-900">{c.name}</td>
                    <td className="p-3 font-mono text-slate-700">{c.phone}</td>
                    <td className="p-3 text-slate-600">{c.address}</td>
                    <td className="p-3 font-bold text-slate-900">{c.totalOrders}</td>
                    <td className="p-3 font-black text-emerald-800">₹{c.totalSpent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: STORE SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-w-2xl">
          <h3 className="font-extrabold text-slate-900 text-lg font-serif">General Store Configuration</h3>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Brand Name</label>
              <input
                type="text"
                value={settingsForm.brandName}
                onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">WhatsApp Order Receive Number (with country code, e.g. 919876543210)</label>
              <input
                type="text"
                value={settingsForm.whatsappNumber}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Delivery Area Name</label>
              <input
                type="text"
                value={settingsForm.deliveryArea}
                onChange={(e) => setSettingsForm({ ...settingsForm, deliveryArea: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Delivery Fee (₹)</label>
                <input
                  type="number"
                  value={settingsForm.deliveryFee}
                  onChange={(e) => setSettingsForm({ ...settingsForm, deliveryFee: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Min Order for Free Delivery (₹)</label>
                <input
                  type="number"
                  value={settingsForm.minOrderForFreeDelivery}
                  onChange={(e) => setSettingsForm({ ...settingsForm, minOrderForFreeDelivery: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Admin Dashboard Secret PIN</label>
              <input
                type="password"
                maxLength={6}
                value={settingsForm.adminPin}
                onChange={(e) => setSettingsForm({ ...settingsForm, adminPin: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-center tracking-widest"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-900 text-white font-extrabold rounded-xl shadow-md text-xs"
            >
              Save General Store Settings
            </button>
          </form>

          {settingsSaveMsg && (
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
              {settingsSaveMsg}
            </p>
          )}
        </div>
      )}

      {/* CSV Import Modal */}
      <CSVImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImportSuccess={() => {
          loadAllData();
          onRefreshData();
        }}
      />

      {/* Add / Edit Product Modal */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="font-extrabold font-serif">{editingProduct.id ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  placeholder="e.g. Country Tomato"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-extrabold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit Weight *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.unit || '1 kg'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unit: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    placeholder="1 kg / 500g / 1 Bunch"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={editingProduct.categoryId}
                  onChange={(e) => {
                    const cat = categories.find(c => c.id === e.target.value);
                    setEditingProduct({
                      ...editingProduct,
                      categoryId: e.target.value,
                      categoryName: cat?.name || 'Fresh Vegetables',
                      subcategory: cat?.subcategories[0] || 'Daily Veggies',
                    });
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.active !== false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, active: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span>Active (Visible)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.isStock !== false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isStock: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span>In Stock</span>
                </label>
              </div>

              <div className="pt-4 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Price Adjustment Modal */}
      {isBulkPriceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base font-serif">Bulk Price Adjustment</h3>
            <p className="text-xs text-slate-500">Update prices across products by percentage or flat rate.</p>

            <form onSubmit={handleApplyBulkPrice} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Category</label>
                <select
                  value={bulkPriceCat}
                  onChange={(e) => setBulkPriceCat(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                >
                  <option value="all">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Percentage Increase (+) or Decrease (-)</label>
                <input
                  type="number"
                  placeholder="e.g. 10 for +10% or -5 for -5%"
                  value={bulkPercentage}
                  onChange={(e) => setBulkPercentage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Or Flat Rupee Change (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 5 for +₹5"
                  value={bulkFlat}
                  onChange={(e) => setBulkFlat(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsBulkPriceModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-amber-500 text-slate-900 font-extrabold rounded-xl"
                >
                  Apply Price Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Edit Modal */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base font-serif">
              {editingCategory.id ? 'Edit Category' : 'Add Category'}
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subcategories (comma separated)</label>
                <input
                  type="text"
                  value={(editingCategory.subcategories || []).join(', ')}
                  onChange={(e) => setEditingCategory({
                    ...editingCategory,
                    subcategories: e.target.value.split(',').map(s => s.trim()).filter(Boolean),
                  })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                  placeholder="Daily Veggies, Gourds & Beans, Root Vegetables"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white font-bold rounded-xl"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
