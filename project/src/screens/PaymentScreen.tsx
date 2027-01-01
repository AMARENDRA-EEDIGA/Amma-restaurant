import { useState } from 'react';
import type { CartLine, ShopSettings } from '../types';
import { rupees, takeawayCharge } from '../lib/format';
import { Banknote, Check, CreditCard, Smartphone, Wallet } from 'lucide-react';

interface Props {
  cart: CartLine[];
  settings: ShopSettings;
  orderType: 'Dine-in' | 'Takeaway';
  onBack: () => void;
  onConfirm: (paymentMethod: string) => void;
}

const METHOD_ICONS: Record<string, typeof Banknote> = {
  Cash: Banknote,
  UPI: Smartphone,
  Card: CreditCard,
};

export default function PaymentScreen({ cart, settings, orderType, onBack, onConfirm }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const subtotal = cart.reduce((s, l) => s + l.qty * l.price, 0);
  const charge = orderType === 'Takeaway'
    ? takeawayCharge(subtotal, settings.takeawayChargeType, settings.takeawayChargeValue)
    : 0;
  const total = subtotal + charge;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500 text-sm uppercase tracking-wide">Amount to collect ({orderType})</p>
          <p className="text-4xl font-extrabold text-emerald-700 mt-1">{rupees(total)}</p>
          {charge > 0 && (
            <p className="text-xs text-gray-400 mt-1">
              Includes {rupees(charge)} takeaway charge
            </p>
          )}
        </div>

        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-1">Payment method</p>
        <div className="grid grid-cols-2 gap-3">
          {settings.paymentMethods.map((method) => {
            const Icon = METHOD_ICONS[method] ?? Wallet;
            return (
              <button
                key={method}
                onClick={() => setSelected(method)}
                className={`py-8 rounded-2xl flex flex-col items-center gap-2 text-lg font-bold border-2 transition-all active:scale-[0.97] ${
                  selected === method
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-emerald-400'
                }`}
              >
                <Icon size={30} />
                {method}
                {selected === method && <Check size={18} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 bg-white border-t border-gray-200 flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 py-4 rounded-2xl bg-gray-200 text-gray-800 text-lg font-bold active:scale-[0.98] transition-transform"
        >
          Back
        </button>
        <button
          onClick={() => selected && onConfirm(selected)}
          disabled={!selected}
          className="flex-[2] py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-lg font-bold shadow-lg active:scale-[0.98] transition-all"
        >
          Confirm and Print Token
        </button>
      </div>
    </div>
  );
}
