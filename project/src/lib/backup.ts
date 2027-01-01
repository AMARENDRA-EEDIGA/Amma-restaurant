import { useCallback, useEffect, useState } from 'react';
import { loadCategories, loadItems, loadOrders, loadSettings } from './storage';
import { queueLength, syncAll, type SyncStatus } from './cloud';

export interface BackupState {
  status: SyncStatus;
  pending: number;
  lastSyncAt: string | null;
  syncNow: () => void;
  markDirty: () => void;
}

const LAST_SYNC_KEY = 'benne.lastSyncAt';

export function useBackup(): BackupState {
  const [status, setStatus] = useState<SyncStatus>('offline');
  const [pending, setPending] = useState(() => queueLength());
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(() =>
    localStorage.getItem(LAST_SYNC_KEY));
  const [dirty, setDirty] = useState(false);

  const runSync = useCallback(async () => {
    setStatus('syncing');
    try {
      const result = await syncAll({
        categories: loadCategories(),
        items: loadItems(),
        orders: loadOrders(),
        settings: loadSettings(),
      });
      setStatus(result);
      setPending(queueLength());
      if (result === 'synced') {
        const now = new Date().toISOString();
        localStorage.setItem(LAST_SYNC_KEY, now);
        setLastSyncAt(now);
      }
    } catch {
      setStatus('error');
    } finally {
      setDirty(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const tick = () => { if (!cancelled) void runSync(); };
    if (!dirty) return () => { cancelled = true; };
    tick();
    const timeout = setTimeout(tick, 5000);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [dirty, runSync]);

  useEffect(() => {
    const tick = () => void runSync();
    const interval = setInterval(tick, 60_000);
    const onOnline = () => tick();
    window.addEventListener('online', onOnline);
    return () => {
      clearInterval(interval);
      window.removeEventListener('online', onOnline);
    };
  }, [runSync]);

  return {
    status,
    pending,
    lastSyncAt,
    syncNow: () => void runSync(),
    markDirty: () => setDirty(true),
  };
}
