import React, { useState } from 'react';
import { Order, StoreSettings } from '../types';
import { CheckCircle2, MessageSquare, Copy, Check, X, MapPin, Truck, Phone, PackageCheck } from 'lucide-react';
import { generateWhatsAppOrderMessage, openWhatsApp } from '../utils/whatsapp';

interface OrderConfirmationModalProps {
  order: Order | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  settings,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const waText = generateWhatsAppOrderMessage(order, settings);

  const handleOpenWhatsApp = () => {
    openWhatsApp(settings.whatsappNumber, waText);
  };

  const handleCopyOrderText = () => {
    navigator.clipboard.writeText(waText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Top Celebration Bar */}
        <div className="p-6 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white text-center space-y-2 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 bg-white text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-900/30">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-extrabold font-serif">Order Successfully Placed!</h2>
          <p className="text-xs text-emerald-100">
            Order #{order.orderNumber} • Sourced Fresh for Vadavalli
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Main Action Banner */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-center space-y-3">
            <p className="text-xs text-slate-700 font-medium">
              We have automatically generated your order text for WhatsApp. Tap below if WhatsApp did not launch automatically:
            </p>
            <button
              onClick={handleOpenWhatsApp}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-5 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Open WhatsApp with Order Summary</span>
            </button>
          </div>

          {/* Customer & Address Card */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 font-bold text-slate-900">
              <span>Delivery Recipient</span>
              <span className="text-emerald-700">₹{order.totalAmount} Total</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Name</p>
                <p className="font-bold text-slate-800">{order.customerName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Phone</p>
                <p className="font-bold text-slate-800">{order.customerPhone}</p>
              </div>
            </div>
            <div className="pt-1">
              <p className="text-[10px] uppercase font-bold text-slate-400">Vadavalli Address</p>
              <p className="font-semibold text-slate-800">{order.deliveryAddress}</p>
              {order.landmark && (
                <p className="text-[11px] text-slate-500">Landmark: {order.landmark}</p>
              )}
            </div>
          </div>

          {/* Ordered Items Summary */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Ordered Produce Items</p>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-800">{item.productName}</span>
                    <span className="text-slate-500 text-[11px] ml-1">({item.unit})</span>
                  </div>
                  <div className="text-right font-bold text-slate-900">
                    {item.quantity} × ₹{item.price} = ₹{item.itemTotal}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Tracker */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <p className="text-xs font-bold text-slate-800">Delivery Status</p>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="p-2 bg-emerald-100 text-emerald-900 font-bold rounded-lg border border-emerald-300">
                1. Order Placed ✓
              </div>
              <div className="p-2 bg-slate-100 text-slate-600 rounded-lg border border-slate-200">
                2. Out for Delivery
              </div>
              <div className="p-2 bg-slate-100 text-slate-600 rounded-lg border border-slate-200">
                3. Delivered
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            onClick={handleCopyOrderText}
            className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Summary Copied' : 'Copy Summary'}</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
