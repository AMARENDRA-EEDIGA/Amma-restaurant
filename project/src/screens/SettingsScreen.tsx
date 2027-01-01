import { useState } from 'react';
import type { ShopSettings } from '../types';
import { sanitizeText, uid } from '../lib/format';
import { Check, Plus, Printer, Store, Tag, Trash2, X } from 'lucide-react';

interface Props {
  settings: ShopSettings;
  onChange: (s: ShopSettings) => void;
}

export default function SettingsScreen({ settings, onChange }: Props) {
  const [name, setName] = useState(settings.name);
  const [saved, setSaved] = useState(false);
  const [newMethod, setNewMethod] = useState('');

  const inputCls = 'border border-gray-300 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-gray-900';

  const save = () => {
    onChange({ ...settings, name: sanitizeText(name) || 'Benne' });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const update = (patch: Partial<ShopSettings>) => onChange({ ...settings, ...patch });

  const addPrinter = () => {
    const printer = { id: uid(), name: `Printer ${settings.printers.length + 1}`, paperWidth: 58 as const };
    update({ printers: [...settings.printers, printer], activePrinterId: settings.activePrinterId || printer.id });
  };

  const removePrinter = (id: string) => {
    if (settings.printers.length === 1) return;
    const printers = settings.printers.filter((p) => p.id !== id);
    update({
      printers,
      activePrinterId: settings.activePrinterId === id ? printers[0].id : settings.activePrinterId,
    });
  };

  const addMethod = () => {
    const m = sanitizeText(newMethod);
    if (!m || settings.paymentMethods.some((x) => x.toLowerCase() === m.toLowerCase())) return;
    update({ paymentMethods: [...settings.paymentMethods, m] });
    setNewMethod('');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
            <Store size={16} /> Shop name (shows on token)
          </label>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} className={inputCls + ' w-full'} />
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
            <Printer size={16} /> Printers
          </p>
          {settings.printers.map((p) => (
            <div key={p.id} className={`rounded-xl border-2 p-3 space-y-2 ${settings.activePrinterId === p.id ? 'border-emerald-500 bg-emerald-50/40' : 'border-gray-200'}`}>
              <div className="flex gap-2 items-center">
                <input
                  value={p.name}
                  onChange={(e) => update({
                    printers: settings.printers.map((x) => (x.id === p.id ? { ...x, name: sanitizeText(e.target.value) || x.name } : x)),
                  })}
                  className={inputCls + ' flex-1'}
                  maxLength={25}
                />
                {settings.printers.length > 1 && (
                  <button
                    onClick={() => removePrinter(p.id)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 rounded-xl p-2.5 active:scale-95 transition-transform"
                    aria-label={`Remove ${p.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                {([58, 80] as const).map((w) => (
                  <button
                    key={w}
                    onClick={() => update({ printers: settings.printers.map((x) => (x.id === p.id ? { ...x, paperWidth: w } : x)) })}
                    className={`flex-1 py-2.5 rounded-lg font-bold border-2 transition-all active:scale-[0.97] ${
                      p.paperWidth === w ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    {w}mm
                  </button>
                ))}
              </div>
              <button
                onClick={() => update({ activePrinterId: p.id })}
                disabled={settings.activePrinterId === p.id}
                className={`w-full py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1 ${
                  settings.activePrinterId === p.id ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {settings.activePrinterId === p.id ? <><Check size={16} /> Active printer</> : 'Use this printer'}
              </button>
            </div>
          ))}
          <button
            onClick={addPrinter}
            className="text-emerald-700 text-sm font-semibold flex items-center gap-1"
          >
            <Plus size={16} /> Add another printer
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
            <Tag size={16} /> Payment methods
          </p>
          <div className="flex flex-wrap gap-2">
            {settings.paymentMethods.map((m) => (
              <span key={m} className="bg-gray-100 rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-2">
                {m}
                {settings.paymentMethods.length > 1 && (
                  <button onClick={() => update({ paymentMethods: settings.paymentMethods.filter((x) => x !== m) })} aria-label={`Remove ${m}`}>
                    <X size={14} className="text-gray-500" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addMethod(); }}
              placeholder="e.g. Card, Meal coupon"
              className={inputCls + ' flex-1'}
              maxLength={20}
            />
            <button onClick={addMethod} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 font-semibold active:scale-95 transition-transform">
              Add
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Order types</p>
          <label className="flex items-center justify-between py-2">
            <span className="font-semibold text-gray-900">Dine-in orders</span>
            <input
              type="checkbox"
              checked={settings.dineInEnabled}
              onChange={(e) => update({ dineInEnabled: e.target.checked })}
              className="w-6 h-6 accent-emerald-600"
            />
          </label>
          <label className="flex items-center justify-between py-2">
            <span className="font-semibold text-gray-900">Takeaway orders</span>
            <input
              type="checkbox"
              checked={settings.takeawayEnabled}
              onChange={(e) => update({ takeawayEnabled: e.target.checked })}
              className="w-6 h-6 accent-emerald-600"
            />
          </label>

          <div className="border-t border-gray-100 pt-3 space-y-3">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Takeaway charge</p>
            <div className="flex gap-2">
              {(['flat', 'percent'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => update({ takeawayChargeType: t })}
                  className={`flex-1 py-2.5 rounded-lg font-bold border-2 transition-all ${
                    settings.takeawayChargeType === t
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  {t === 'flat' ? 'Fixed ₹' : 'Percent %'}
                </button>
              ))}
            </div>
            <input
              value={String(settings.takeawayChargeValue)}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '');
                update({ takeawayChargeValue: v === '' ? 0 : Number(v) });
              }}
              inputMode="decimal"
              placeholder={settings.takeawayChargeType === 'flat' ? 'Charge in ₹ (0 = none)' : 'Charge in % (0 = none)'}
              className={inputCls + ' w-full'}
            />
            <p className="text-xs text-gray-400">
              {settings.takeawayChargeValue <= 0
                ? 'No takeaway charge will be added.'
                : settings.takeawayChargeType === 'flat'
                  ? `Adds ₹${settings.takeawayChargeValue} to every takeaway order.`
                  : `Adds ${settings.takeawayChargeValue}% of the order subtotal.`}
            </p>
          </div>
        </div>

        <button
          onClick={save}
          className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
        >
          {saved ? <Check size={20} /> : null}
          {saved ? 'Saved' : 'Save settings'}
        </button>
      </div>
    </div>
  );
}
