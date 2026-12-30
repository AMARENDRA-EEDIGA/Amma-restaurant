import { useState } from 'react';
import type { ShopSettings } from '../types';
import { saveSettings } from '../lib/storage';
import { sanitizeText } from '../lib/format';
import { Check, Store } from 'lucide-react';

interface Props {
  settings: ShopSettings;
  onChange: (s: ShopSettings) => void;
}

export default function SettingsScreen({ settings, onChange }: Props) {
  const [name, setName] = useState(settings.name);
  const [saved, setSaved] = useState(false);

  const save = () => {
    const next = { ...settings, name: sanitizeText(name) || 'Benne' };
    saveSettings(next);
    onChange(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const inputCls = 'border border-gray-300 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-gray-900';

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
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Printer paper width</p>
          <div className="grid grid-cols-2 gap-3">
            {([58, 80] as const).map((w) => (
              <button
                key={w}
                onClick={() => onChange({ ...settings, paperWidth: w })}
                className={`py-4 rounded-xl font-bold border-2 transition-all active:scale-[0.97] ${
                  settings.paperWidth === w
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-gray-200 text-gray-700'
                }`}
              >
                {w}mm
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400">Pick the width matching your thermal printer roll.</p>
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
