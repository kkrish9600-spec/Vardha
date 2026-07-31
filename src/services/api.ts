import { Product, Category, Order, StoreSettings, Customer, DeliveryPartner, DashboardStats, UserRole } from '../types';

const BASE_URL = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const api = {
  // PRODUCTS
  async getProducts(role: UserRole = 'customer'): Promise<Product[]> {
    const res = await fetch(`${BASE_URL}/products?role=${role}`);
    return handleResponse<Product[]>(res);
  },

  async createProduct(productData: Partial<Product>): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    return handleResponse<Product>(res);
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse<Product>(res);
  },

  async deleteProduct(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async bulkUploadProducts(products: Partial<Product>[], mode: 'append' | 'replace' = 'append'): Promise<{ success: boolean; count: number; products: Product[] }> {
    const res = await fetch(`${BASE_URL}/products/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products, mode }),
    });
    return handleResponse(res);
  },

  async bulkPriceUpdate(params: { categoryId?: string; percentageChange?: number; flatChange?: number; roundToNearest?: boolean }): Promise<{ success: boolean; updatedCount: number; products: Product[] }> {
    const res = await fetch(`${BASE_URL}/products/bulk-price`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return handleResponse(res);
  },

  // CATEGORIES
  async getCategories(): Promise<Category[]> {
    const res = await fetch(`${BASE_URL}/categories`);
    return handleResponse<Category[]>(res);
  },

  async createCategory(cat: Partial<Category>): Promise<Category> {
    const res = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cat),
    });
    return handleResponse<Category>(res);
  },

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse<Category>(res);
  },

  async deleteCategory(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // ORDERS
  async getOrders(): Promise<Order[]> {
    const res = await fetch(`${BASE_URL}/orders`);
    return handleResponse<Order[]>(res);
  },

  async createOrder(orderData: Partial<Order>): Promise<Order> {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    return handleResponse<Order>(res);
  },

  async updateOrderStatus(id: string, statusData: { orderStatus?: string; paymentStatus?: string; deliveryPartnerId?: string; deliveryPartnerName?: string }): Promise<Order> {
    const res = await fetch(`${BASE_URL}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statusData),
    });
    return handleResponse<Order>(res);
  },

  // SETTINGS
  async getSettings(): Promise<StoreSettings> {
    const res = await fetch(`${BASE_URL}/settings`);
    return handleResponse<StoreSettings>(res);
  },

  async updateSettings(settingsData: Partial<StoreSettings>): Promise<StoreSettings> {
    const res = await fetch(`${BASE_URL}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsData),
    });
    return handleResponse<StoreSettings>(res);
  },

  // CUSTOMERS & DELIVERY PARTNERS
  async getCustomers(): Promise<Customer[]> {
    const res = await fetch(`${BASE_URL}/customers`);
    return handleResponse<Customer[]>(res);
  },

  async getDeliveryPartners(): Promise<DeliveryPartner[]> {
    const res = await fetch(`${BASE_URL}/delivery-partners`);
    return handleResponse<DeliveryPartner[]>(res);
  },

  // DASHBOARD STATS
  async getStats(): Promise<DashboardStats> {
    const res = await fetch(`${BASE_URL}/stats`);
    return handleResponse<DashboardStats>(res);
  },
};
