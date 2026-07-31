import React, { useState } from 'react';
import { ShoppingBag, Search, MapPin, Shield, Truck, Menu, X, LogOut, ExternalLink, MessageCircle } from 'lucide-react';
import { UserRole, StoreSettings } from '../types';

interface NavbarProps {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentRole: UserRole;
  onNavigatePath: (path: string) => void;
  onLogout: () => void;
  settings: StoreSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  cartTotal,
  onOpenCart,
  searchQuery,
  onSearchChange,
  currentRole,
  onNavigatePath,
  onLogout,
  settings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Bar Banner Notice */}
      <div className="bg-slate-900 text-white text-xs py-1.5 px-4 font-medium border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300">
              Serving <strong className="text-white">{settings.deliveryArea || 'Vadavalli Branch'}</strong>
            </span>
            <span className="hidden sm:inline text-slate-400">• Daily Fresh Harvest</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300 text-xs">
            <a
              href="https://wa.me/919600029246?text=Hello%20Vardha%2C%20I%20would%20like%20to%20place%20an%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-emerald-300 hover:text-white font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp: 919600029246</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigatePath('/')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm transition-transform group-hover:scale-105">
              <span>V</span>
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-emerald-900">
                {settings.brandName || 'Vardha'}
              </h1>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase tracking-wider ml-1">
                Vadavalli Branch
              </span>
            </div>
          </button>
        </div>

        {/* CUSTOMER HEADER VIEW */}
        {currentRole === 'customer' && (
          <>
            {/* Search Bar - Customer View */}
            <div className="hidden md:flex flex-1 max-w-md relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search fresh produce..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-full text-sm outline-none border border-transparent focus:border-emerald-500 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Right Actions for Customer */}
            <div className="flex items-center gap-3">
              {/* Branch Selector Badge */}
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-xs font-semibold text-slate-600 border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Vadavalli, Coimbatore (641041)</span>
              </div>

              {/* Cart Button */}
              <button
                onClick={onOpenCart}
                className="relative flex items-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium text-sm shadow-sm active:scale-95 transition-all"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 text-emerald-400" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-slate-900">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="text-sm font-bold">
                  {cartTotal > 0 ? `₹${cartTotal}` : 'Cart'}
                </span>
              </button>

              {/* Mobile Menu Trigger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </>
        )}

        {/* ADMIN HEADER VIEW */}
        {currentRole === 'admin' && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-bold text-amber-800">
              <Shield className="w-4 h-4 text-amber-600" />
              <span>Admin Dashboard</span>
            </div>
            <button
              onClick={() => onNavigatePath('/')}
              className="text-xs font-semibold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Customer View</span>
            </button>
            <button
              onClick={onLogout}
              className="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg flex items-center gap-1 border border-red-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}

        {/* DELIVERY HEADER VIEW */}
        {currentRole === 'delivery' && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold text-blue-800">
              <Truck className="w-4 h-4 text-blue-600" />
              <span>Delivery Panel</span>
            </div>
            <button
              onClick={() => onNavigatePath('/')}
              className="text-xs font-semibold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Customer View</span>
            </button>
            <button
              onClick={onLogout}
              className="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg flex items-center gap-1 border border-red-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Search Menu for Customer */}
      {mobileMenuOpen && currentRole === 'customer' && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search fruits & veggies..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
            <div className="flex items-center gap-1 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Vadavalli, Coimbatore (641041)</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
