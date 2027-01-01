import { useMemo, useState } from 'react';
import type { CartLine, MenuItem, OrderType, ShopSettings, Variant } from '../types';
import { rupees, takeawayCharge } from '../lib/format';
import { Minus, Plus, ShoppingBag, Utensils, X } from 'lucide-react';

interface Props {
  items: MenuItem[];
  cart: CartLine[];
  settings: ShopSettings;
  orderType: OrderType;
  onChangeOrderType: (t: OrderType) => void;
  onAdd: (item: MenuItem, variant: Variant) => void;
  onRemoveVariant: (item: MenuItem, variant: Variant) => void;
  onViewCart: () => void;
}

export default function OrderScreen({
  items, cart, settings, orderType, onChangeOrderType, onAdd, onRemoveVariant, onViewCart,
}: Props) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [variantPickerFor, setVariantPickerFor] = useState<MenuItem | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.categoryId))),
    [items],
  );
  const shown = selectedCat ? items.filter((i) => i.categoryId === selectedCat) : items;
  const catName = (id: string) => items.find((i) => i.categoryId === id)?.name ?? id;

  const subtotal = cart.reduce((s, l) => s + l.qty * l.price, 0);
  const charge = orderType === 'Takeaway'
    ? takeawayCharge(subtotal, settings.takeawayChargeType, settings.takeawayChargeValue)
    : 0;
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const grandTotal = subtotal + charge;

  const qtyOf = (itemId: string, variantId: string) =>
    cart.find((l) => l.itemId === itemId && l.variantId === variantId)?.qty ?? 0;

  const itemQty = (item: MenuItem) =>
    item.variants.reduce((s, v) => s + qtyOf(item.id, v.id), 0);

  const handleTileTap = (item: MenuItem) => {
    const active = item.variants.filter((v) => v.available);
    if (active.length === 1) {
      onAdd(item, active[0]);
    } else if (active.length > 1) {
      setVariantPickerFor(item);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {settings.dineInEnabled && settings.takeawayEnabled && (
        <div className="flex gap-2 p-3 bg-white border-b border-gray-200">
          {(['Dine-in', 'Takeaway'] as OrderType[]).map((t) => (
            <button
              key={t}
              onClick={() => onChangeOrderType(t)}
              className={`flex-1 py-3 rounded-xl text-base font-bold border-2 transition-all active:scale-[0.98] ${
                orderType === t
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow'
                  : 'bg-white border-gray-200 text-gray-600'
              }`}
            >
              {t === 'Dine-in' ? <Utensils size={18} className="inline mr-2 -mt-1" /> : <ShoppingBag size={18} className="inline mr-2 -mt-1" />}
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto px-4 py-3 bg-white border-b border-gray-200">
        <button
          onClick={() => setSelectedCat(null)}
          className={`px-5 py-3 rounded-xl text-base font-semibold whitespace-nowrap transition-all active:scale-95 ${
            selectedCat === null ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCat(c)}
            className={`px-5 py-3 rounded-xl text-base font-semibold whitespace-nowrap transition-all active:scale-95 ${
              selectedCat === c ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {catName(c)}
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
            const activeVariants = item.variants.filter((v) => v.available);
            const soldOut = activeVariants.length === 0 || !item.available;
            const inCart = itemQty(item);
            const priceLabel = activeVariants.length > 1
              ? `₹${Math.min(...activeVariants.map((v) => v.price))}+`
              : activeVariants[0]
                ? rupees(activeVariants[0].price)
                : '—';
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 flex flex-col justify-between min-h-[110px] transition-all ${
                  soldOut
                    ? 'bg-gray-100 border border-gray-200 opacity-60'
                    : inCart > 0
                      ? 'bg-emerald-50 border-2 border-emerald-500'
                      : 'bg-white border border-gray-200 shadow-sm active:scale-[0.98]'
                }`}
              >
                <button
                  onClick={() => !soldOut && handleTileTap(item)}
                  disabled={soldOut}
                  className="text-left flex-1"
                >
                  <p className="font-semibold text-gray-900 leading-tight">{item.name}</p>
                  <p className="text-emerald-700 font-bold mt-1">{priceLabel}</p>
                  {soldOut && <p className="text-xs font-semibold text-red-500 mt-1 uppercase">Sold out</p>}
                  {activeVariants.length > 1 && !soldOut && (
                    <p className="text-xs text-gray-400 mt-1">{activeVariants.length} options</p>
                  )}
                </button>
                {!soldOut && inCart > 0 && (
                  <div className="flex flex-wrap justify-end gap-1.5 mt-2">
                    {activeVariants.filter((v) => qtyOf(item.id, v.id) > 0).map((v) => (
                      <div key={v.id} className="flex items-center gap-1 bg-white rounded-full pl-1 pr-2 py-0.5 border border-emerald-500 shadow-sm">
                        <button
                          onClick={() => onRemoveVariant(item, v)}
                          aria-label={`Remove one ${item.name} ${v.name}`}
                          className="bg-gray-100 text-gray-800 rounded-full w-7 h-7 flex items-center justify-center active:scale-90 transition-transform"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-bold text-sm min-w-[1.25rem] text-center">{qtyOf(item.id, v.id)}</span>
                        <button
                          onClick={() => onAdd(item, v)}
                          aria-label={`Add one ${item.name} ${v.name}`}
                          className="bg-emerald-600 text-white rounded-full w-7 h-7 flex items-center justify-center active:scale-90 transition-transform"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
          <span className="ml-2">{rupees(grandTotal)}</span>
        </button>
      </div>

      {variantPickerFor && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4" onClick={() => setVariantPickerFor(null)}>
          <div
            className="bg-white rounded-2xl w-full max-w-sm p-5 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="font-bold text-lg">{variantPickerFor.name}</p>
              <button onClick={() => setVariantPickerFor(null)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-2">
              {variantPickerFor.variants.filter((v) => v.available).map((v) => {
                const q = qtyOf(variantPickerFor.id, v.id);
                return (
                  <div key={v.id} className="flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3">
                    <div>
                      <p className="font-semibold">{v.name}</p>
                      <p className="text-emerald-700 font-bold text-sm">{rupees(v.price)}</p>
                    </div>
                    {q === 0 ? (
                      <button
                        onClick={() => { onAdd(variantPickerFor, v); setVariantPickerFor(null); }}
                        className="bg-emerald-600 text-white rounded-full w-11 h-11 flex items-center justify-center active:scale-90 transition-transform"
                        aria-label={`Add ${v.name}`}
                      >
                        <Plus size={22} />
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onRemoveVariant(variantPickerFor, v)}
                          className="bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center active:scale-90"
                          aria-label={`Remove one ${v.name}`}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-bold min-w-[1.5rem] text-center">{q}</span>
                        <button
                          onClick={() => onAdd(variantPickerFor, v)}
                          className="bg-emerald-600 text-white rounded-full w-9 h-9 flex items-center justify-center active:scale-90"
                          aria-label={`Add one ${v.name}`}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
