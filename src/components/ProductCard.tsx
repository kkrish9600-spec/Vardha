import React from 'react';
import { Product } from '../types';
import { Plus, Minus, ShoppingCart, Check, Info } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
}) => {
  return (
    <div className="bg-slate-50 hover:bg-white rounded-2xl p-3.5 border border-slate-100 hover:border-slate-200 shadow-sm hover:shadow transition-all duration-200 flex flex-col justify-between group">
      {/* Product Image Container */}
      <div 
        onClick={() => onSelectProduct(product)}
        className="relative aspect-square overflow-hidden bg-white rounded-xl mb-3 flex items-center justify-center cursor-pointer border border-slate-100/80"
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Unit Tag Badge */}
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-200/80 shadow-xs">
          {product.unit}
        </div>

        {/* Popular Tag */}
        {product.isFeatured && (
          <div className="absolute top-2 right-2 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs">
            Popular
          </div>
        )}

        {/* Stock Status Badge if Out of stock */}
        {!product.isStock && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center rounded-xl">
            <span className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="flex-1 flex flex-col justify-between space-y-2">
        <div onClick={() => onSelectProduct(product)} className="cursor-pointer space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {product.subcategory || product.categoryName}
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs text-slate-500 line-clamp-1 leading-snug">
              {product.description}
            </p>
          )}
        </div>

        {/* Price & Cart Actions */}
        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
          <div>
            <div className="text-emerald-600 font-bold text-sm">
              ₹{product.price} <span className="text-[10px] text-slate-400 font-normal">/{product.unit}</span>
            </div>
          </div>

          {/* Quantity Controls or Add Button */}
          {product.isStock ? (
            quantityInCart > 0 ? (
              <div className="flex items-center bg-emerald-600 text-white rounded-lg p-0.5 shadow-sm">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQuantity(product.id, quantityInCart - 1);
                  }}
                  className="w-6 h-6 rounded-md hover:bg-emerald-700 flex items-center justify-center font-bold active:scale-90 transition-transform"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="px-2 font-bold text-xs min-w-[20px] text-center">
                  {quantityInCart}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQuantity(product.id, quantityInCart + 1);
                  }}
                  className="w-6 h-6 rounded-md hover:bg-emerald-700 flex items-center justify-center font-bold active:scale-90 transition-transform"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(product);
                }}
                className="flex items-center gap-1 bg-white hover:bg-emerald-600 text-emerald-700 hover:text-white border border-slate-200 hover:border-emerald-600 px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-95 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ADD</span>
              </button>
            )
          ) : (
            <span className="text-[10px] font-bold text-slate-400 bg-slate-200/60 px-2 py-1 rounded-md">
              Sold Out
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
