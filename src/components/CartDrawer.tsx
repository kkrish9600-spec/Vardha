import React, { useState } from 'react';
import { CartItem, StoreSettings, Order } from '../types';
import { X, Trash2, Plus, Minus, ShoppingBag, MapPin, QrCode, CreditCard, Banknote, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { generateWhatsAppOrderMessage, openWhatsApp } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onClearCart: () => void;
  settings: StoreSettings;
  onOrderPlacedSuccess: (order: Order) => void;
  onOpenQRModal: (orderData: Partial<Order>) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onClearCart,
  settings,
  onOrderPlacedSuccess,
  onOpenQRModal,
}) => {
  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'online' | 'cod'>('qr');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const isFreeDelivery = subtotal >= settings.minOrderForFreeDelivery;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : settings.deliveryFee;
  const totalAmount = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setErrorMsg('Please enter your name, mobile number, and Vadavalli delivery address.');
      return;
    }

    if (customerPhone.trim().replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setErrorMsg('');

    const orderPayload: Partial<Order> = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: address.trim(),
      landmark: landmark.trim(),
      area: 'Vadavalli, Coimbatore',
      items: cart.map(c => ({
        productId: c.product.id,
        productName: c.product.name,
        unit: c.product.unit,
        price: c.product.price,
        quantity: c.quantity,
        itemTotal: c.product.price * c.quantity,
      })),
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      notes: notes.trim(),
    };

    // If QR Code payment chosen, open QR code scan modal first
    if (paymentMethod === 'qr') {
      onOpenQRModal(orderPayload);
      onClose();
      return;
    }

    // Direct Online Payment or Cash on Delivery
    try {
      setIsSubmitting(true);
      const isOnline = paymentMethod === 'online';
      const createdOrder = await api.createOrder({
        ...orderPayload,
        paymentStatus: isOnline ? 'completed' : 'pending',
        txnReference: isOnline ? 'UPI-ONLINE-' + Math.floor(100000 + Math.random() * 900000) : 'COD',
      });

      // Clear cart
      onClearCart();
      onClose();

      // Trigger WhatsApp
      const waMsg = generateWhatsAppOrderMessage(createdOrder, settings);
      openWhatsApp(settings.whatsappNumber, waMsg);

      // Trigger success confirmation modal
      onOrderPlacedSuccess(createdOrder);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-slide-left">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-300" />
            <h2 className="text-lg font-extrabold font-serif">Your Fresh Cart</h2>
            <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 font-serif">Your cart is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Explore our fresh daily harvest of vegetables & fruits in Vadavalli.
              </p>
            </div>
            <button
              onClick={onClose}
              className="mt-2 bg-emerald-600 text-white text-xs font-bold px-6 py-2.5 rounded-full shadow-md hover:bg-emerald-700 transition-colors"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-4 sm:p-5 space-y-6">
            {/* Cart Items List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Ordered Produce</span>
                <button
                  onClick={onClearCart}
                  className="text-red-500 hover:text-red-700 flex items-center gap-1 lowercase font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{product.name}</h4>
                      <p className="text-[11px] text-slate-500 font-medium">₹{product.price} / {product.unit}</p>
                      <p className="text-xs font-black text-slate-900 mt-0.5">₹{product.price * quantity}</p>
                    </div>

                    {/* Qty controls */}
                    <div className="flex items-center bg-white border border-slate-200 rounded-full p-1 shadow-sm">
                      <button
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        className="w-6 h-6 rounded-full text-slate-700 hover:bg-slate-100 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-bold text-xs">{quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        className="w-6 h-6 rounded-full text-slate-700 hover:bg-slate-100 flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Details Form */}
            <form onSubmit={handleCheckout} className="space-y-4 pt-4">
              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm font-serif">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Vadavalli Delivery Address</span>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senthil Kumar"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Street Address (Vadavalli) *</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Door No, Street Name, Vadavalli, Coimbatore"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Near Maharani Theatre / Maharani Bus Stop"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-slate-900 font-serif">Select Payment Option</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === 'qr'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-2 ring-emerald-600/20 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-emerald-600" />
                    <span className="text-[11px]">Scan QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === 'online'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-2 ring-emerald-600/20 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-emerald-600" />
                    <span className="text-[11px]">Pay Online</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === 'cod'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-2 ring-emerald-600/20 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-600" />
                    <span className="text-[11px]">Cash on Delivery</span>
                  </button>
                </div>
              </div>

              {/* Delivery & Bill Breakdown */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-slate-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Vadavalli Delivery Fee</span>
                  <span className="font-bold text-emerald-700">
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                {!isFreeDelivery && (
                  <p className="text-[11px] text-amber-700 font-medium">
                    Add ₹{settings.minOrderForFreeDelivery - subtotal} more for FREE delivery in Vadavalli!
                  </p>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-slate-900">
                  <span className="font-bold text-sm">Total Payable</span>
                  <span className="font-black text-xl text-emerald-800">₹{totalAmount}</span>
                </div>
              </div>

              {/* Submit / WhatsApp Trigger Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 text-sm transition-all active:scale-95 disabled:opacity-50"
              >
                <span>{paymentMethod === 'qr' ? 'Continue to Scan & Pay QR' : 'Place Order & Send to WhatsApp'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
