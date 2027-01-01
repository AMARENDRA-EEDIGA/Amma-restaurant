import type { Order, ShopSettings } from '../types';
import { formatTime, ordersToday, rupees } from '../lib/format';
import { downloadBackup, printToken } from '../lib/print';
import { Banknote, Download, Printer, Smartphone, Store } from 'lucide-react';

interface Props {
  orders: Order[];
  settings: ShopSettings;
}

export default function HistoryScreen({ orders, settings }: Props) {
  const todays = ordersToday(orders);
  const total = todays.reduce((s, o) => s + o.total, 0);
  const methodTotals = settings.paymentMethods.map((m) => ({
    method: m,
    amount: todays.filter((o) => o.paymentMethod === m).reduce((s, o) => s + o.total, 0),
  }));
  const shown = [...todays].reverse();

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500 text-sm uppercase tracking-wide">Today's total</p>
          <p className="text-4xl font-extrabold text-emerald-700 mt-1">{rupees(total)}</p>
          <p className="text-sm text-gray-400 mt-1">{todays.length} orders</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {methodTotals.map(({ method, amount }) => {
            const Icon = method === 'Cash' ? Banknote : method === 'UPI' ? Smartphone : Store;
            return (
              <div key={method} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex items-center gap-3">
                <Icon className="text-emerald-600" size={26} />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{method}</p>
                  <p className="font-bold text-lg">{rupees(amount)}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-1 pt-2">Today's orders</p>
        {shown.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No orders yet today</p>
        ) : (
          shown.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-lg text-gray-900">{o.tokenCode}</p>
                  <p className="text-xs text-gray-400">{formatTime(o.dateISO)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-emerald-700">{rupees(o.total)}</p>
                  <p className="text-xs font-medium text-gray-500">
                    {o.orderType} · {o.paymentMethod}
                  </p>
                </div>
                <button
                  onClick={() => printToken(o, settings)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl p-2.5 active:scale-95 transition-transform"
                  aria-label={`Reprint ${o.tokenCode}`}
                >
                  <Printer size={18} />
                </button>
              </div>
              <ul className="mt-2 border-t border-dashed border-gray-200 pt-2 space-y-0.5">
                {o.lines.map((l) => (
                  <li key={l.key} className="flex justify-between text-sm text-gray-600">
                    <span>
                      {l.name}
                      {l.variantName !== 'Regular' && ` (${l.variantName})`} × {l.qty}
                    </span>
                    <span>{rupees(l.qty * l.price)}</span>
                  </li>
                ))}
                {o.takeawayCharge > 0 && (
                  <li className="flex justify-between text-sm text-gray-500">
                    <span>Takeaway charge</span>
                    <span>{rupees(o.takeawayCharge)}</span>
                  </li>
                )}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-white border-t border-gray-200">
        <button
          onClick={() => downloadBackup(orders)}
          className="w-full py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <Download size={18} /> Download all orders (backup file)
        </button>
      </div>
    </div>
  );
}
