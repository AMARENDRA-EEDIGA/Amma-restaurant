import { useState } from 'react';
import type { BackupState } from '../lib/backup';
import { restoreFromCloud } from '../lib/cloud';
import { formatDateTime } from '../lib/format';
import type { Category, MenuItem, Order, ShopSettings } from '../types';
import { CheckCircle2, CloudDownload, CloudOff, CloudUpload, Info, Loader2 } from 'lucide-react';

interface Props {
  backup: BackupState;
  onRestore: (data: {
    orders: Order[];
    categories: Category[];
    items: MenuItem[];
    settings: Partial<ShopSettings> | null;
  }) => void;
}

export default function BackupScreen({ backup, onRestore }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const doRestore = async () => {
    const ok = window.confirm(
      'Restore will replace this device\u2019s menu, settings and history with the cloud backup. Continue?',
    );
    if (!ok) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const result = await restoreFromCloud();
      if (result.orderCount === 0 && result.categories.length === 0 && result.items.length === 0) {
        setError('No backup found in the cloud yet. Back up from your main device first.');
        return;
      }
      onRestore(result);
      setMessage(`Restored ${result.orderCount} orders, ${result.items.length} items and settings from the cloud.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed. Check your internet connection.');
    } finally {
      setBusy(false);
    }
  };

  const statusText: Record<string, string> = {
    synced: 'Everything on this device is safely backed up to the cloud.',
    syncing: 'Backing up this device\u2019s data to the cloud…',
    offline: 'No internet right now. Orders are saved on this device and will back up automatically when you\u2019re back online.',
    error: 'Cloud backup hasn\u2019t completed yet. Data is safe on this device; it will retry automatically.',
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 space-y-2">
          <div className="flex items-center gap-3">
            {backup.status === 'synced' && <CheckCircle2 className="text-emerald-600" size={28} />}
            {backup.status === 'syncing' && <Loader2 className="text-emerald-600 animate-spin" size={28} />}
            {(backup.status === 'offline' || backup.status === 'error') && (
              <CloudOff className="text-amber-600" size={28} />
            )}
            <div>
              <p className="font-bold text-lg text-gray-900">Cloud backup</p>
              <p className="text-sm text-gray-500">{statusText[backup.status]}</p>
            </div>
          </div>
          {backup.lastSyncAt && (
            <p className="text-xs text-gray-400 pt-1">Last backup: {formatDateTime(backup.lastSyncAt)}</p>
          )}
        </div>

        <button
          onClick={backup.syncNow}
          disabled={backup.status === 'syncing'}
          className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-lg font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
        >
          <CloudUpload size={22} />
          Back up now
        </button>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 space-y-3">
          <p className="flex items-center gap-2 font-bold text-gray-900">
            <CloudDownload size={20} className="text-emerald-700" /> Restore from cloud
          </p>
          <p className="text-sm text-gray-500">
            Use this on a new tablet, or if this device\u2019s browser data was cleared. It replaces
            what\u2019s on this device with the latest cloud backup.
          </p>
          <button
            onClick={doRestore}
            disabled={busy}
            className="w-full py-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:bg-gray-200 text-gray-800 font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : <CloudDownload size={18} />}
            Restore data to this device
          </button>
        </div>

        {message && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-2 text-sm text-emerald-800">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" /> {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-2 text-sm text-red-700">
            <Info size={18} className="shrink-0 mt-0.5" /> {error}
          </div>
        )}

        <div className="bg-gray-100 rounded-2xl p-4 text-sm text-gray-600 space-y-1.5">
          <p className="font-semibold text-gray-800">How this works</p>
          <p>The app always runs from this device first — it never needs the internet to take orders or print tokens.</p>
          <p>Whenever internet is available, it quietly copies your orders, menu and settings to secure cloud storage as a safety copy.</p>
          <p>If a device is lost, replaced, or cleared, another device (or the same one) can pull everything back with Restore.</p>
        </div>
      </div>
    </div>
  );
}
