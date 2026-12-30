import { useEffect, useState } from 'react';
import type { CartLine, Category, MenuItem } from '../types';
import { rupees } from '../lib/format';
import { Minus, Plus, ShoppingBag } from 'lucide-react';

interface Props {
  categories: Category[];
  items: MenuItem[];
  cart: CartLine[];
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
  onViewCart: () => void;
}

export default function OrderScreen({ categories, items, cart, onAdd, onRemove, onViewCart }: Props) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  const shown = selectedCat ? items.filter((i) => i.categoryId === selectedCat) : items;
  const catName = (id: string) => categories.find((category) => category.id === id)?.name ?? id;

  useEffect(() => {
    if (selectedCat && !categories.some((category) => category.id === selectedCat)) {
      setSelectedCat(null);
    }
  }, [categories, selectedCat]);

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const cartTotal = cart.reduce((s, l) => s + l.qty * l.price, 0);

  const qtyOf = (id: string) => cart.find((l) => l.itemId === id)?.qty ?? 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 overflow-x-auto px-4 py-3 bg-white border-b border-gray-200">
        <button
          onClick={() => setSelectedCat(null)}
          className={`px-5 py-3 rounded-xl text-base font-semibold whitespace-nowrap transition-all active:scale-95 ${
            selectedCat === null
              ? 'bg-emerald-600 text-white shadow'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCat(category.id)}
            className={`px-5 py-3 rounded-xl text-base font-semibold whitespace-nowrap transition-all active:scale-95 ${
              selectedCat === category.id
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {catName(category.id)}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
          <ShoppingBag size={48} className="mb-4" />
          <p className="text-lg font-medium">No items yet</p>
          <p className="text-sm mt-1">Add categories and items from the Manage tab.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 content-start">
          {shown.map((item) => {
            const q = qtyOf(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 flex flex-col justify-between min-h-[110px] transition-all active:scale-[0.98] ${
                  q > 0 ? 'bg-emerald-50 border-2 border-emerald-500' : 'bg-white border border-gray-200 shadow-sm'
                }`}
              >
                <div>
                  <p className="font-semibold text-gray-900 leading-tight">{item.name}</p>
                  <p className="text-emerald-700 font-bold mt-1">{rupees(item.price)}</p>
                </div>
                <div className="flex justify-end mt-2">
                  {q === 0 ? (
                    <button
                      onClick={() => onAdd(item)}
                      aria-label={`Add ${item.name}`}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full w-11 h-11 flex items-center justify-center shadow active:scale-90 transition-transform"
                    >
                      <Plus size={24} />
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 bg-white rounded-full px-2 py-1 border border-emerald-500 shadow-sm">
                      <button
                        onClick={() => onRemove(item)}
                        aria-label={`Remove one ${item.name}`}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-full w-9 h-9 flex items-center justify-center active:scale-90 transition-transform"
                      >
                        <Minus size={18} />
                      </button>
                      <span className="font-bold text-lg text-gray-900 min-w-[1.5rem] text-center">{q}</span>
                      <button
                        onClick={() => onAdd(item)}
                        aria-label={`Add one ${item.name}`}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full w-9 h-9 flex items-center justify-center active:scale-90 transition-transform"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="p-3 bg-white border-t border-gray-200">
        <button
          onClick={onViewCart}
          disabled={cartCount === 0}
          className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-lg font-bold flex items-center justify-center gap-3 shadow-lg active:scale-[0.98] transition-all"
        >
          <ShoppingBag size={22} />
          View Cart
          <span className="bg-white/25 rounded-full px-3 py-0.5 text-base">{cartCount} items</span>
          <span className="ml-2">{rupees(cartTotal)}</span>
        </button>
      </div>
    </div>
  );
}
