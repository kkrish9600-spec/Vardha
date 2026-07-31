import { Order, StoreSettings } from '../types';

export const DEFAULT_WHATSAPP_NUMBER = '919600029246';

/**
 * Formats WhatsApp order message for Vardha Delivery
 */
export function generateWhatsAppOrderMessage(order: Order, _settings?: StoreSettings): string {
  const productsList = order.items
    .map((item) => `• ${item.productName} × ${item.quantity} - ₹${item.itemTotal}`)
    .join('\n');

  let paymentText = 'Cash on Delivery';
  if (order.paymentMethod === 'qr' || order.paymentMethod === 'online') {
    paymentText = `Paid via UPI (${order.txnReference || 'Paid'})`;
  } else {
    paymentText = 'Cash on Delivery';
  }

  const encodedAddress = encodeURIComponent(`${order.deliveryAddress}, Vadavalli, Coimbatore 641041`);
  const mapsUrl = `https://maps.google.com/?q=${encodedAddress}`;

  const message = `Hello Vardha,

New Order

Customer:
Name: ${order.customerName}
Mobile: ${order.customerPhone}

Delivery Address:
Address: ${order.deliveryAddress}
Area: ${order.area || 'Vadavalli'}
Landmark: ${order.landmark || 'Vadavalli Area'}
Pincode: 641041

Location:
${mapsUrl}

Products:
${productsList}

Grand Total: ₹${order.totalAmount}

Payment:
${paymentText}`;

  return message;
}

export function openWhatsApp(phoneNumber?: string, messageText?: string): void {
  // Sanitize phone number to pure digits without spaces, +, or hyphens
  let cleaned = (phoneNumber || '').replace(/\D/g, '');
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  if (!cleaned || cleaned.length < 10) {
    cleaned = DEFAULT_WHATSAPP_NUMBER;
  }
  cleaned = cleaned.replace(/\D/g, '');

  const text = messageText
    ? messageText
    : 'Hello Vardha,\n\nI would like to place an order.\n\nThank you.';

  const encodedText = encodeURIComponent(text);
  const whatsappUrl = `https://wa.me/${cleaned}?text=${encodedText}`;

  if (typeof window !== 'undefined') {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }
}


