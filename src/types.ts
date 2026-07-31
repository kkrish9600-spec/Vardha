/**
 * Vardha Delivery - Types & Interfaces
 */

export type UserRole = 'customer' | 'admin' | 'delivery';

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subcategory: string;
  price: number; // In Rupees (₹)
  unit: string; // e.g. "1 kg", "500g", "1 Bunch", "250g", "1 Pc"
  image: string;
  description: string;
  isStock: boolean; // Stock availability
  stockQuantity?: number;
  active: boolean; // Active/Inactive flag (if false, hidden from customer app)
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  subcategories: string[];
  iconName?: string;
  displayOrder: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'online' | 'qr' | 'cod';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type OrderStatus = 'placed' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  landmark?: string;
  area: string; // Default: Vadavalli, Coimbatore
  items: {
    productId: string;
    productName: string;
    unit: string;
    price: number;
    quantity: number;
    itemTotal: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number; // In ₹
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  txnReference?: string;
  orderStatus: OrderStatus;
  createdAt: string;
  notes?: string;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  deliveryArea: string;
  whatsappNumber: string;
  supportPhone: string;
  upiId: string;
  merchantName: string;
  qrImageUrl: string;
  deliveryFee: number;
  minOrderForFreeDelivery: number;
  adminPin: string;
  isAcceptingOrders: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  landmark?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  active: boolean;
  activeDeliveriesCount: number;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  txnReference?: string;
  timestamp: string;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayOrdersCount: number;
  todayRevenue: number;
}
