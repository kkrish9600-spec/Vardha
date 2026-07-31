import React from 'react';
import { Category } from '../types';
import { Carrot, Apple, Leaf, ShoppingBag, Check } from 'lucide-react';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  selectedSubcategory: string;
  onSelectSubcategory: (subcategory: string) => void;
  totalActiveCount: number;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  selectedSubcategory,
  onSelectSubcategory,
  totalActiveCount,
}) => {
  const selectedCat = categories.find(c => c.id === selectedCategoryId);

  const renderIcon = (name?: string) => {
    switch (name) {
      case 'Carrot':
        return <Carrot className="w-4 h-4" />;
      case 'Apple':
        return <Apple className="w-4 h-4" />;
      case 'Leaf':
        return <Leaf className="w-4 h-4" />;
      default:
        return <ShoppingBag className="w-4 h-4" />;
    }
  };

  return (
    <div className="mx-4 sm:mx-6 lg:mx-8 mb-6 space-y-3">
      {/* Primary Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth">
        {/* All Products Tab */}
        <button
          onClick={() => {
            onSelectCategory('all');
            onSelectSubcategory('all');
          }}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-medium text-xs whitespace-nowrap transition-all ${
            selectedCategoryId === 'all'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>All Produce</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
            selectedCategoryId === 'all' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {totalActiveCount}
          </span>
        </button>

        {/* Dynamic Category List */}
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                onSelectSubcategory('all');
              }}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-medium text-xs whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {renderIcon(cat.iconName)}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Subcategories Filter Chips */}
      {selectedCat && selectedCat.subcategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[11px] mr-1">Filter:</span>
          <button
            onClick={() => onSelectSubcategory('all')}
            className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
              selectedSubcategory === 'all'
                ? 'bg-slate-900 text-white font-bold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All {selectedCat.name}
          </button>
          {selectedCat.subcategories.map((sub) => {
            const isSubSelected = selectedSubcategory === sub;
            return (
              <button
                key={sub}
                onClick={() => onSelectSubcategory(sub)}
                className={`px-3 py-1.5 rounded-full font-medium transition-colors whitespace-nowrap ${
                  isSubSelected
                    ? 'bg-emerald-800 text-white font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
