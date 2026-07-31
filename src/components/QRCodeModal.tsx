import React, { useState } from 'react';
import { Order, StoreSettings } from '../types';
import { X, QrCode, Copy, Check, ArrowRight, ShieldCheck, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { generateWhatsAppOrderMessage, openWhatsApp } from '../utils/whatsapp';

interface QRCodeModalProps {
  orderData: Partial<Order> | null;
  settings: StoreSettings;
  onClose: () => void;
  onSuccess: (completedOrder: Order) => void;
  onClearCart: () => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  orderData,
  settings,
  onClose,
  onSuccess,
  onClearCart,
}) => {
  const [txnRef, setTxnRef] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!orderData) return null;

  const totalAmount = orderData.totalAmount || 0;
  const upiUri = `upi://pay?pa=${settings.upiId || 'vardhadelivery@upi'}&pn=${encodeURIComponent(settings.merchantName || 'Vardha Fresh')}&am=${totalAmount}&cu=INR`;

  const copyUpiId = () => {
    navigator.clipboard.writeText(settings.upiId || 'vardhadelivery@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleConfirmAndSendWhatsApp = async () => {
    try {
      setIsSubmitting(true);
      setErrorMsg('');

      const createdOrder = await api.createOrder({
        ...orderData,
        paymentMethod: 'qr',
        paymentStatus: txnRef.trim() ? 'completed' : 'pending',
        txnReference: txnRef.trim() || 'QR-PAYMENT-PENDING',
      });

      // Clear cart
      onClearCart();

      // Send to WhatsApp
      const waMessage = generateWhatsAppOrderMessage(createdOrder, settings);
      openWhatsApp(settings.whatsappNumber, waMessage);

      // Trigger success confirmation modal
      onSuccess(createdOrder);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record payment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-extrabold text-base font-serif">Scan QR & Pay</h3>
              <p className="text-[11px] text-emerald-200">Vardha Fresh Delivery</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-center">
          {/* Payable Amount Highlight */}
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount to Pay</p>
            <p className="text-3xl font-black text-emerald-800 mt-0.5">₹{totalAmount}</p>
            <p className="text-[11px] text-emerald-700 font-medium mt-1">
              Order for {orderData.customerName} ({orderData.customerPhone})
            </p>
          </div>

          {/* QR Code Graphic / Image */}
          <div className="flex flex-col items-center space-y-3">
            <div className="p-3 bg-white border-2 border-emerald-500/30 rounded-2xl shadow-lg relative group">
              <img
                src={
                  settings.qrImageUrl ||
                  'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=400'
                }
                alt="Payment QR Code"
                className="w-48 h-48 object-contain rounded-lg"
              />
            </div>

            <p className="text-xs text-slate-500">
              Scan using any UPI App (GPay, PhonePe, Paytm, BHIM)
            </p>
          </div>

          {/* UPI ID Copy Field */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs">
            <div className="text-left overflow-hidden">
              <p className="text-[10px] text-slate-400 font-bold uppercase">UPI ID</p>
              <p className="font-bold text-slate-800 truncate">{settings.upiId || 'vardhadelivery@upi'}</p>
            </div>
            <button
              onClick={copyUpiId}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1 transition-all active:scale-95"
            >
              {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Transaction UTR Reference Input */}
          <div className="text-left space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              Transaction Ref / UTR No. (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 320492810482 or UPI Txn ID"
              value={txnRef}
              onChange={(e) => setTxnRef(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-slate-400">
              Enter reference number for faster verification by delivery executive.
            </p>
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
          <button
            onClick={handleConfirmAndSendWhatsApp}
            disabled={isSubmitting}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-6 rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 text-sm transition-all active:scale-95 disabled:opacity-50"
          >
            <span>Payment Done - Continue to WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="w-full text-slate-500 hover:text-slate-800 text-xs font-bold py-1.5"
          >
            Cancel / Choose Different Payment Method
          </button>
        </div>
      </div>
    </div>
  );
};
