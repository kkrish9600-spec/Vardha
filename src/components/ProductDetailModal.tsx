import React from 'react';
import { Product } from '../types';
import { X, Plus, Minus, ShoppingBag, Truck, ShieldCheck, MapPin } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  quantityInCart: number;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  quantityInCart,
  onClose,
  onAddToCart,
  onUpdateQuantity,
}) => {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header Image */}
        <div className="relative aspect-[4/3] bg-slate-100">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-900/60 text-white flex items-center justify-center hover:bg-slate-900 transition-colors shadow-md"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full">
            {product.unit}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-md">
              {product.categoryName} • {product.subcategory}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 mt-2 font-serif">
              {product.name}
            </h2>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-black text-slate-900">
                ₹{product.price}
              </span>
              <span className="text-xs font-medium text-slate-500">
                per {product.unit}
              </span>
            </div>
          </div>

          {product.description && (
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed">
              {product.description}
            </div>
          )}

          {/* Location & Delivery Promise */}
          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Sourced & Delivered fresh in <strong>Vadavalli, Coimbatore</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>Delivered within 2 hours of morning harvest</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Guaranteed freshness or instant replacement</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Unit Price</p>
            <p className="text-lg font-black text-slate-900">₹{product.price}</p>
          </div>

          {product.isStock ? (
            quantityInCart > 0 ? (
              <div className="flex items-center bg-emerald-700 text-white rounded-full p-1.5 shadow-md">
                <button
                  onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                  className="w-8 h-8 rounded-full bg-emerald-800 hover:bg-emerald-900 flex items-center justify-center font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-black text-base min-w-[32px] text-center">
                  {quantityInCart}
                </span>
                <button
                  onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                  className="w-8 h-8 rounded-full bg-emerald-800 hover:bg-emerald-900 flex items-center justify-center font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onAddToCart(product)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-full shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add to Cart</span>
              </button>
            )
          ) : (
            <button
              disabled
              className="bg-slate-200 text-slate-500 font-bold py-3 px-6 rounded-full cursor-not-allowed"
            >
              Currently Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
