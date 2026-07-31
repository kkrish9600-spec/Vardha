import React from 'react';
import { Truck, Clock, ShieldCheck, QrCode, MessageSquare } from 'lucide-react';
import { StoreSettings } from '../types';

interface BannerProps {
  settings: StoreSettings;
}

export const Banner: React.FC<BannerProps> = ({ settings }) => {
  return (
    <div className="bg-white rounded-2xl mx-4 sm:mx-6 lg:mx-8 my-4 shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider border border-emerald-200">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>2-Hour Delivery in Vadavalli</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
            Fresh Fruits & Vegetables Handpicked Daily for <span className="text-emerald-700">Vadavalli</span>
          </h1>

          <p className="text-slate-600 text-sm leading-relaxed">
            Directly sourced from Coimbatore farmers each morning. Order instantly on WhatsApp or scan QR code for fast checkout.
          </p>

          {/* Value badges */}
          <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-slate-600">
            <span className="px-3 py-1 bg-slate-100 rounded-lg border border-slate-200 font-medium">
              🚚 Free Delivery above ₹{settings.minOrderForFreeDelivery || 299}
            </span>
            <span className="px-3 py-1 bg-slate-100 rounded-lg border border-slate-200 font-medium">
              💬 Instant WhatsApp Order
            </span>
            <span className="px-3 py-1 bg-slate-100 rounded-lg border border-slate-200 font-medium">
              📲 Quick UPI QR Payments
            </span>
          </div>
        </div>

        {/* Feature badge card */}
        <div className="w-full lg:w-auto flex-shrink-0 bg-slate-50 p-5 rounded-2xl border border-slate-200 max-w-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Freshness Guarantee</span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-sm font-bold text-slate-900">100% Quality Inspected</p>
          <p className="text-xs text-slate-500">Unsatisfied items replaced with zero questions asked.</p>
          <div className="pt-2 border-t border-slate-200 text-[11px] font-semibold text-slate-500">
            PIN 641041 • Vadavalli Area
          </div>
        </div>
      </div>
    </div>
  );
};
