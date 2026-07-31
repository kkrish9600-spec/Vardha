import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initialProducts, initialCategories, initialSettings, initialCustomers, initialDeliveryPartners } from './src/data/initialData';
import { Product, Category, Order, StoreSettings, Customer, DeliveryPartner, DashboardStats } from './src/types';

const DATA_FILE = path.join(process.cwd(), 'vardha_store.json');

// Interface for persistent DB JSON
interface DatabaseSchema {
  products: Product[];
  categories: Category[];
  orders: Order[];
  settings: StoreSettings;
  customers: Customer[];
  deliveryPartners: DeliveryPartner[];
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileData = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(fileData) as DatabaseSchema;
      // Ensure all fields exist
      return {
        products: parsed.products || initialProducts,
        categories: parsed.categories || initialCategories,
        orders: parsed.orders || [],
        settings: parsed.settings || initialSettings,
        customers: parsed.customers || initialCustomers,
        deliveryPartners: parsed.deliveryPartners || initialDeliveryPartners,
      };
    }
  } catch (err) {
    console.error('Error reading database file, using defaults:', err);
  }

  // Initial schema
  const initialData: DatabaseSchema = {
    products: initialProducts,
    categories: initialCategories,
    orders: [],
    settings: initialSettings,
    customers: initialCustomers,
    deliveryPartners: initialDeliveryPartners,
  };

  saveDatabase(initialData);
  return initialData;
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database file:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  let db = loadDatabase();

  // Helper to sync DB
  const sync = () => saveDatabase(db);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Vardha Fresh Delivery', time: new Date().toISOString() });
  });

  // PRODUCTS API
  app.get('/api/products', (req, res) => {
    const role = req.query.role as string;
    let list = [...db.products];

    // Customer should strictly see ONLY active products
    if (role === 'customer' || !role) {
      list = list.filter(p => p.active === true);
    }

    res.json(list);
  });

  app.post('/api/products', (req, res) => {
    const pData = req.body;
    const newProduct: Product = {
      id: 'p-' + Date.now(),
      name: pData.name || 'Fresh Item',
      categoryId: pData.categoryId || 'cat-veg',
      categoryName: pData.categoryName || 'Fresh Vegetables',
      subcategory: pData.subcategory || 'Daily Veggies',
      price: Number(pData.price) || 0,
      unit: pData.unit || '1 kg',
      image: pData.image || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600',
      description: pData.description || '',
      isStock: pData.isStock !== false,
      stockQuantity: Number(pData.stockQuantity) || 50,
      active: pData.active !== false,
      isFeatured: Boolean(pData.isFeatured),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    sync();
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = db.products.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const current = db.products[index];
    const updated: Product = {
      ...current,
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : current.price,
      active: req.body.active !== undefined ? Boolean(req.body.active) : current.active,
      isStock: req.body.isStock !== undefined ? Boolean(req.body.isStock) : current.isStock,
      updatedAt: new Date().toISOString(),
    };

    db.products[index] = updated;
    sync();
    res.json(updated);
  });

  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const initialLen = db.products.length;
    db.products = db.products.filter(p => p.id !== id);

    if (db.products.length === initialLen) {
      return res.status(404).json({ error: 'Product not found' });
    }

    sync();
    res.json({ success: true, message: 'Product deleted successfully' });
  });

  // Bulk Upload / Replace Products
  app.post('/api/products/bulk', (req, res) => {
    const { products: newItems, mode } = req.body; // mode: 'append' | 'replace'

    if (!Array.isArray(newItems)) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    const formatted: Product[] = newItems.map((p, idx) => ({
      id: 'p-' + Date.now() + '-' + idx,
      name: p.name || 'Imported Item',
      categoryId: p.categoryId || 'cat-veg',
      categoryName: p.categoryName || 'Fresh Vegetables',
      subcategory: p.subcategory || 'Daily Veggies',
      price: Number(p.price) || 0,
      unit: p.unit || '1 kg',
      image: p.image || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600',
      description: p.description || '',
      isStock: p.isStock !== false,
      stockQuantity: Number(p.stockQuantity) || 50,
      active: p.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    if (mode === 'replace') {
      db.products = formatted;
    } else {
      db.products = [...formatted, ...db.products];
    }

    sync();
    res.json({ success: true, count: formatted.length, products: db.products });
  });

  // Bulk Price Update (% or flat)
  app.patch('/api/products/bulk-price', (req, res) => {
    const { categoryId, percentageChange, flatChange, roundToNearest } = req.body;

    let updatedCount = 0;
    db.products = db.products.map(p => {
      if (!categoryId || categoryId === 'all' || p.categoryId === categoryId) {
        let newPrice = p.price;
        if (percentageChange) {
          newPrice = newPrice * (1 + Number(percentageChange) / 100);
        }
        if (flatChange) {
          newPrice = newPrice + Number(flatChange);
        }

        if (roundToNearest) {
          newPrice = Math.round(newPrice);
        } else {
          newPrice = Math.round(newPrice * 100) / 100;
        }

        newPrice = Math.max(1, newPrice); // Price cannot be below 1
        updatedCount++;
        return { ...p, price: newPrice, updatedAt: new Date().toISOString() };
      }
      return p;
    });

    sync();
    res.json({ success: true, updatedCount, products: db.products });
  });

  // CATEGORIES API
  app.get('/api/categories', (req, res) => {
    res.json(db.categories);
  });

  app.post('/api/categories', (req, res) => {
    const { name, subcategories, iconName } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const newCat: Category = {
      id: 'cat-' + Date.now(),
      name,
      subcategories: Array.isArray(subcategories) ? subcategories : [],
      iconName: iconName || 'ShoppingBag',
      displayOrder: db.categories.length + 1,
    };

    db.categories.push(newCat);
    sync();
    res.status(201).json(newCat);
  });

  app.put('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    const idx = db.categories.findIndex(c => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Category not found' });

    db.categories[idx] = { ...db.categories[idx], ...req.body };
    sync();
    res.json(db.categories[idx]);
  });

  app.delete('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    db.categories = db.categories.filter(c => c.id !== id);
    sync();
    res.json({ success: true });
  });

  // ORDERS API
  app.get('/api/orders', (req, res) => {
    res.json(db.orders);
  });

  app.post('/api/orders', (req, res) => {
    const orderInput = req.body;
    if (!orderInput.customerName || !orderInput.customerPhone || !orderInput.items?.length) {
      return res.status(400).json({ error: 'Customer details and non-empty items required' });
    }

    const orderNum = 'VRD-' + Math.floor(100000 + Math.random() * 900000);
    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNum,
      customerName: orderInput.customerName,
      customerPhone: orderInput.customerPhone,
      deliveryAddress: orderInput.deliveryAddress || 'Vadavalli, Coimbatore',
      landmark: orderInput.landmark || '',
      area: orderInput.area || 'Vadavalli, Coimbatore',
      items: orderInput.items,
      subtotal: Number(orderInput.subtotal) || 0,
      deliveryFee: Number(orderInput.deliveryFee) || 0,
      totalAmount: Number(orderInput.totalAmount) || 0,
      paymentMethod: orderInput.paymentMethod || 'qr',
      paymentStatus: orderInput.paymentStatus || 'pending',
      txnReference: orderInput.txnReference || '',
      orderStatus: 'placed',
      createdAt: new Date().toISOString(),
      notes: orderInput.notes || '',
    };

    db.orders.unshift(newOrder);

    // Sync Customer Directory
    let cust = db.customers.find(c => c.phone === newOrder.customerPhone);
    if (cust) {
      cust.totalOrders += 1;
      cust.totalSpent += newOrder.totalAmount;
      cust.lastOrderDate = newOrder.createdAt;
      cust.address = newOrder.deliveryAddress;
    } else {
      db.customers.push({
        id: 'cust-' + Date.now(),
        name: newOrder.customerName,
        phone: newOrder.customerPhone,
        address: newOrder.deliveryAddress,
        landmark: newOrder.landmark,
        totalOrders: 1,
        totalSpent: newOrder.totalAmount,
        lastOrderDate: newOrder.createdAt,
      });
    }

    sync();
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { orderStatus, paymentStatus, deliveryPartnerId, deliveryPartnerName } = req.body;

    const idx = db.orders.findIndex(o => o.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Order not found' });

    if (orderStatus) db.orders[idx].orderStatus = orderStatus;
    if (paymentStatus) db.orders[idx].paymentStatus = paymentStatus;
    if (deliveryPartnerId !== undefined) db.orders[idx].deliveryPartnerId = deliveryPartnerId;
    if (deliveryPartnerName !== undefined) db.orders[idx].deliveryPartnerName = deliveryPartnerName;

    sync();
    res.json(db.orders[idx]);
  });

  // SETTINGS API
  app.get('/api/settings', (req, res) => {
    res.json(db.settings);
  });

  app.put('/api/settings', (req, res) => {
    db.settings = { ...db.settings, ...req.body };
    sync();
    res.json(db.settings);
  });

  // CUSTOMERS API
  app.get('/api/customers', (req, res) => {
    res.json(db.customers);
  });

  // DELIVERY PARTNERS API
  app.get('/api/delivery-partners', (req, res) => {
    res.json(db.deliveryPartners);
  });

  // STATS DASHBOARD API
  app.get('/api/stats', (req, res) => {
    const totalProducts = db.products.length;
    const activeProducts = db.products.filter(p => p.active).length;
    const inactiveProducts = totalProducts - activeProducts;
    const outOfStockProducts = db.products.filter(p => !p.isStock).length;

    const totalOrders = db.orders.length;
    const pendingOrders = db.orders.filter(o => o.orderStatus === 'placed' || o.orderStatus === 'confirmed').length;
    const completedOrders = db.orders.filter(o => o.orderStatus === 'delivered').length;

    const totalRevenue = db.orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = db.orders.filter(o => o.createdAt.startsWith(todayStr));
    const todayOrdersCount = todayOrders.length;
    const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const stats: DashboardStats = {
      totalProducts,
      activeProducts,
      inactiveProducts,
      outOfStockProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue,
      todayOrdersCount,
      todayRevenue,
    };

    res.json(stats);
  });

  // VITE OR STATIC SERVING
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vardha Fresh Delivery Server listening on http://localhost:${PORT}`);
  });
}

startServer();
