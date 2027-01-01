import type { SyncStatus } from '../lib/cloud';
import { CheckCircle2, CloudOff, Loader2, RefreshCw, TriangleAlert } from 'lucide-react';

interface Props {
  status: SyncStatus;
  pending: number;
  onSyncNow: () => void;
}

export default function SyncBadge({ status, pending, onSyncNow }: Props) {
  const config: Record<SyncStatus, { icon: typeof CloudOff; text: string; cls: string }> = {
    synced: { icon: CheckCircle2, text: 'Backed up', cls: 'bg-white/15 text-white' },
    syncing: { icon: Loader2, text: 'Backing up…', cls: 'bg-white/15 text-white' },
    offline: { icon: CloudOff, text: 'Offline mode', cls: 'bg-amber-400/90 text-amber-950' },
    error: { icon: TriangleAlert, text: pending > 0 ? `${pending} pending` : 'Retry needed', cls: 'bg-red-400/90 text-red-950' },
  };
  const { icon: Icon, text, cls } = config[status];

  return (
    <button
      onClick={onSyncNow}
      title="Back up now"
      className={`${cls} rounded-full px-3 py-1 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-transform`}
    >
      <Icon size={14} className={status === 'syncing' ? 'animate-spin' : ''} />
      {text}
      {status === 'error' && <RefreshCw size={12} />}
    </button>
  );
}
