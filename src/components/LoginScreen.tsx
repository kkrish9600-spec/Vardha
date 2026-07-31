import React, { useState } from 'react';
import { Shield, Truck, Key, Lock, Phone, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../types';

interface LoginScreenProps {
  role: 'admin' | 'delivery';
  onLoginSuccess: () => void;
  onNavigateCustomer: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  role,
  onLoginSuccess,
  onNavigateCustomer,
}) => {
  const [pin, setPin] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');

  const isAdmin = role === 'admin';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isAdmin) {
      // Default admin pin is 1234 or pass admin123
      if (pin === '1234' || pin === 'admin123' || identifier.toLowerCase() === 'admin') {
        onLoginSuccess();
      } else {
        setError('Invalid Admin PIN or password. (Default PIN: 1234)');
      }
    } else {
      // Default delivery pin is 5678 or pass delivery123
      if (pin === '5678' || pin === 'delivery123' || identifier === '9876543210') {
        onLoginSuccess();
      } else {
        setError('Invalid Executive PIN or phone number. (Default PIN: 5678)');
      }
    }
  };

  const fillQuickDemo = () => {
    if (isAdmin) {
      setIdentifier('admin');
      setPin('1234');
    } else {
      setIdentifier('9876543210');
      setPin('5678');
    }
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
            isAdmin ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {isAdmin ? <Shield className="w-7 h-7" /> : <Truck className="w-7 h-7" />}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-serif">
            {isAdmin ? 'Admin Portal Access' : 'Delivery Partner Access'}
          </h2>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? 'Authorized store management portal for Vardha Fresh Vadavalli.'
              : 'Log in to view assigned delivery routes and customer locations.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {isAdmin ? 'Username / Admin ID' : 'Phone Number / Partner ID'}
            </label>
            <div className="relative">
              {isAdmin ? (
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              ) : (
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              )}
              <input
                type="text"
                placeholder={isAdmin ? 'Enter admin ID (e.g. admin)' : 'Enter phone (e.g. 9876543210)'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Security PIN / Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder={isAdmin ? 'Default PIN: 1234' : 'Default PIN: 5678'}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono tracking-widest"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-3 rounded-xl text-white font-bold text-sm shadow-md transition-all active:scale-95 ${
              isAdmin ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isAdmin ? 'Sign In as Admin' : 'Sign In to Delivery Route'}
          </button>
        </form>

        {/* Quick Credentials Info for Demo */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700">Demo Quick Access</span>
            <button
              onClick={fillQuickDemo}
              className="text-emerald-700 hover:underline font-bold text-[11px]"
            >
              Auto-fill Credentials
            </button>
          </div>
          <p className="text-slate-500 text-[11px]">
            {isAdmin
              ? 'Default Admin PIN: 1234'
              : 'Default Delivery PIN: 5678'}
          </p>
        </div>

        {/* Back to Customer Storefront */}
        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            onClick={onNavigateCustomer}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-700 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Customer Grocery App</span>
          </button>
        </div>
      </div>
    </div>
  );
};
