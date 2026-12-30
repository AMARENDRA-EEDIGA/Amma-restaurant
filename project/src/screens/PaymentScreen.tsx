import { useState } from 'react';
import type { CartLine, PaymentType } from '../types';
import { rupees } from '../lib/format';
import { Banknote, Smartphone, Check } from 'lucide-react';

interface Props {
  cart: CartLine[];
  onBack: () => void;
  onConfirm: (paymentType: PaymentType) => void;
}

export default function PaymentScreen({ cart, onBack, onConfirm }: Props) {
  const [paymentType, setPaymentType] = useState<PaymentType | null>(null);
  const total = cart.reduce((s, l) => s + l.qty * l.price, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500 text-sm uppercase tracking-wide">Amount to collect</p>
          <p className="text-4xl font-extrabold text-emerald-700 mt-1">{rupees(total)}</p>
        </div>

        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-1">Payment method</p>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { type: 'Cash' as PaymentType, icon: Banknote, label: 'Cash' },
              { type: 'UPI' as PaymentType, icon: Smartphone, label: 'UPI' },
            ]
          ).map(({ type, icon: Icon, label }) => (
            <button
              key={type}
              onClick={() => setPaymentType(type)}
              className={`py-8 rounded-2xl flex flex-col items-center gap-2 text-lg font-bold border-2 transition-all active:scale-[0.97] ${
                paymentType === type
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-emerald-400'
              }`}
            >
              <Icon size={32} />
              {label}
              {paymentType === type && <Check size={18} />}
            </button>
          ))}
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
          onClick={() => paymentType && onConfirm(paymentType)}
          disabled={!paymentType}
          className="flex-[2] py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-lg font-bold shadow-lg active:scale-[0.98] transition-all"
        >
          Confirm and Print Token
        </button>
      </div>
    </div>
  );
}
