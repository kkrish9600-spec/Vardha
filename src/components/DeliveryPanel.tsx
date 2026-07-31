import React, { useState, useEffect } from 'react';
import { Order, DeliveryPartner } from '../types';
import { Truck, Phone, MapPin, CheckCircle, Navigation, RefreshCw, Clock } from 'lucide-react';
import { api } from '../services/api';

interface DeliveryPanelProps {
  onRefreshData: () => void;
}

export const DeliveryPanel: React.FC<DeliveryPanelProps> = ({ onRefreshData }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>([]);
  const [selectedDpId, setSelectedDpId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [ords, dps] = await Promise.all([
        api.getOrders(),
        api.getDeliveryPartners(),
      ]);
      setOrders(ords);
      setDeliveryPartners(dps);
      if (dps.length > 0 && !selectedDpId) {
        setSelectedDpId(dps[0].id);
      }
    } catch (err) {
      console.error('Error loading delivery panel data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: 'out_for_delivery' | 'delivered') => {
    try {
      const updated = await api.updateOrderStatus(orderId, {
        orderStatus: status,
        paymentStatus: status === 'delivered' ? 'completed' : undefined,
      });
      setOrders(orders.map(o => (o.id === orderId ? updated : o)));
      onRefreshData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const currentDp = deliveryPartners.find(d => d.id === selectedDpId);
  const activeDeliveries = orders.filter(
    o => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled'
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Executive Profile Bar */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-3xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black font-serif">Vadavalli Delivery Executive</h2>
              <span className="bg-blue-500/30 text-blue-200 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-blue-400/30">
                Active Route
              </span>
            </div>
            <p className="text-xs text-blue-200">
              {currentDp ? `${currentDp.name} (${currentDp.vehicleNumber})` : 'Select Executive'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDpId}
            onChange={(e) => setSelectedDpId(e.target.value)}
            className="px-3 py-2 bg-white/10 text-white font-bold text-xs rounded-xl border border-white/20 focus:outline-none focus:bg-slate-900"
          >
            {deliveryPartners.map(dp => (
              <option key={dp.id} value={dp.id} className="text-slate-900">{dp.name}</option>
            ))}
          </select>

          <button
            onClick={loadData}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Orders List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-base font-serif">
            Active Deliveries in Vadavalli ({activeDeliveries.length})
          </h3>
          <span className="text-xs text-slate-500 font-medium">Sorted by dispatch time</span>
        </div>

        {activeDeliveries.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-500 space-y-2">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
            <p className="font-bold text-slate-800">All deliveries completed for today!</p>
            <p className="text-xs text-slate-400">New orders placed by customers in Vadavalli will appear here instantly.</p>
          </div>
        ) : (
          activeDeliveries.map((order) => (
            <div key={order.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 text-base">#{order.orderNumber}</span>
                  <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    ₹{order.totalAmount} ({order.paymentMethod.toUpperCase()})
                  </span>
                </div>
                <div className="flex items-center text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {/* Customer Info & Address */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">{order.customerName}</p>
                    <p className="font-mono text-slate-600 font-bold">{order.customerPhone}</p>
                  </div>
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Customer</span>
                  </a>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-slate-800">{order.deliveryAddress}</p>
                        {order.landmark && <p className="text-slate-500 font-medium">Landmark: {order.landmark}</p>}
                      </div>
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${order.deliveryAddress}, Vadavalli, Coimbatore`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1 text-[11px] flex-shrink-0 shadow"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Map Route</span>
                    </a>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                  <p className="font-bold text-slate-400 text-[10px] uppercase">Produce Items to Deliver</p>
                  <div className="space-y-0.5">
                    {order.items.map((it, idx) => (
                      <p key={idx} className="font-bold text-slate-800 text-xs">
                        • {it.quantity} × {it.productName} ({it.unit})
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Update Buttons */}
              <div className="pt-2 flex items-center gap-3">
                {order.orderStatus !== 'out_for_delivery' && (
                  <button
                    onClick={() => handleUpdateStatus(order.id, 'out_for_delivery')}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Start Delivery (Out for Delivery)</span>
                  </button>
                )}

                <button
                  onClick={() => handleUpdateStatus(order.id, 'delivered')}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Mark as Delivered</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
