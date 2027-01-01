import type { CartLine, OrderType, ShopSettings } from '../types';
import { rupees, takeawayCharge } from '../lib/format';
import { ArrowRight, Minus, Plus, Trash2, Utensils } from 'lucide-react';

interface Props {
  cart: CartLine[];
  settings: ShopSettings;
  orderType: OrderType;
  onInc: (line: CartLine) => void;
  onDec: (line: CartLine) => void;
  onRemoveLine: (line: CartLine) => void;
  onBack: () => void;
  onProceed: () => void;
}

export default function CartScreen({
  cart, settings, orderType, onInc, onDec, onRemoveLine, onBack, onProceed,
}: Props) {
  const subtotal = cart.reduce((s, l) => s + l.qty * l.price, 0);
  const charge = orderType === 'Takeaway'
    ? takeawayCharge(subtotal, settings.takeawayChargeType, settings.takeawayChargeValue)
    : 0;
  const total = subtotal + charge;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 && <p className="text-center text-gray-400 mt-16 text-lg">Cart is empty</p>}
        {cart.map((l) => (
          <div key={l.key} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{l.name}</p>
              {l.variantName !== 'Regular' && <p className="text-sm text-gray-500">{l.variantName}</p>}
              <p className="text-sm text-gray-500">{rupees(l.price)} each</p>
              <p className="text-emerald-700 font-bold mt-1">{rupees(l.qty * l.price)}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-2 py-1 border border-gray-200">
                <button
                  onClick={() => onDec(l)}
                  aria-label={`Decrease ${l.name}`}
                  className="bg-white border border-gray-300 rounded-full w-10 h-10 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <Minus size={18} />
                </button>
                <span className="font-bold text-lg min-w-[1.75rem] text-center">{l.qty}</span>
                <button
                  onClick={() => onInc(l)}
                  aria-label={`Increase ${l.name}`}
                  className="bg-emerald-600 text-white rounded-full w-10 h-10 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <Plus size={18} />
                </button>
              </div>
              <button
                onClick={() => onRemoveLine(l)}
                className="text-red-600 text-sm font-medium flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-red-50 active:scale-95 transition-all"
              >
                <Trash2 size={16} /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white border-t border-gray-200 space-y-3">
        <div className="flex justify-between text-base text-gray-600">
          <span>Subtotal</span>
          <span>{rupees(subtotal)}</span>
        </div>
        {charge > 0 && (
          <div className="flex justify-between text-base text-gray-600">
            <span>Takeaway charge</span>
            <span>{rupees(charge)}</span>
          </div>
        )}
        <div className="flex justify-between text-xl font-bold">
          <span>Grand Total</span>
          <span className="text-emerald-700">{rupees(total)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Utensils size={16} /> {orderType}
        </div>
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 py-4 rounded-2xl bg-gray-200 text-gray-800 text-lg font-bold active:scale-[0.98] transition-transform"
          >
            Back
          </button>
          <button
            onClick={onProceed}
            disabled={cart.length === 0}
            className="flex-[2] py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-lg font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
          >
            Proceed to Payment <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
