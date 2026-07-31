import React from 'react';
import { UserRole } from '../types';
import { X, ShoppingBag, Shield, Truck, Check, Lock } from 'lucide-react';

interface RolePortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
  onNavigatePath: (path: string) => void;
}

export const RolePortalModal: React.FC<RolePortalModalProps> = ({
  isOpen,
  onClose,
  currentPath,
  onNavigatePath,
}) => {
  if (!isOpen) return null;

  const handleSelect = (path: string) => {
    onNavigatePath(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg font-serif">Staff & Partner Access</h3>
            <p className="text-xs text-slate-500">Vardha Fresh Delivery - Internal Portals</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Customer Storefront Card */}
          <button
            onClick={() => handleSelect('/')}
            className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all ${
              currentPath === '/'
                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 ring-2 ring-emerald-600/20'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">Customer Storefront</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">URL: /</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Public customer grocery app for ordering fresh produce in Vadavalli.
              </p>
            </div>
          </button>

          {/* Admin Portal Card */}
          <button
            onClick={() => handleSelect('/admin')}
            className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all ${
              currentPath === '/admin'
                ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-900 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">Admin Portal</span>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                  <Lock className="w-3 h-3" /> /admin
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Protected admin management dashboard. Requires Admin PIN (1234).
              </p>
            </div>
          </button>

          {/* Delivery Executive Panel */}
          <button
            onClick={() => handleSelect('/delivery')}
            className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all ${
              currentPath === '/delivery'
                ? 'bg-blue-50 border-blue-600 text-blue-950 ring-2 ring-blue-600/20'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">Delivery Executive Panel</span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded flex items-center gap-1">
                  <Lock className="w-3 h-3" /> /delivery
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Protected delivery management. Requires Executive PIN (5678).
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

