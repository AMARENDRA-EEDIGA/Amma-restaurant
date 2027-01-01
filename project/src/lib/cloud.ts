import type { Category, MenuItem, Order, ShopSettings } from '../types';
import { getSupabase } from './supabase';

export type SyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

export interface SyncSnapshot {
  categories: Category[];
  items: MenuItem[];
  orders: Order[];
  settings: ShopSettings;
}

const QUEUE_KEY = 'benne.syncQueue';
const MAX_QUEUE = 500;

type QueueItem =
  | { kind: 'orders'; payload: Order[] }
  | { kind: 'state'; payload: { key: string; value: unknown } };

function readQueue(): QueueItem[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueueItem[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueueItem[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE)));
  } catch {
    // storage full — drop oldest half rather than fail
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-Math.floor(MAX_QUEUE / 2))));
    } catch {
      console.error('Sync queue save failed');
    }
  }
}

export function queueLength(): number {
  return readQueue().length;
}

async function pushOrders(orders: Order[]): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || orders.length === 0) return;
  const rows = orders.map((o) => ({
    id: o.id,
    token_number: o.tokenNumber,
    token_code: o.tokenCode,
    date_iso: o.dateISO,
    order_type: o.orderType,
    subtotal: o.subtotal,
    takeaway_charge: o.takeawayCharge,
    total: o.total,
    payment_method: o.paymentMethod,
    lines: o.lines,
  }));
  const { error } = await supabase.from('benne_orders').upsert(rows, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

async function pushState(key: string, value: unknown): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase
    .from('benne_state')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

async function flushQueue(queue: QueueItem[]): Promise<QueueItem[]> {
  const remaining: QueueItem[] = [];
  for (const item of queue) {
    try {
      if (item.kind === 'orders') {
        await pushOrders(item.payload);
      } else {
        await pushState(item.payload.key, item.payload.value);
      }
    } catch {
      remaining.push(item);
    }
  }
  return remaining;
}

export async function syncAll(snapshot: SyncSnapshot): Promise<SyncStatus> {
  const supabase = getSupabase();
  if (!supabase) return 'offline';

  const queue = readQueue();
  queue.push({ kind: 'orders', payload: snapshot.orders });
  queue.push({ kind: 'state', payload: { key: 'categories', value: snapshot.categories } });
  queue.push({ kind: 'state', payload: { key: 'items', value: snapshot.items } });
  queue.push({ kind: 'state', payload: { key: 'settings', value: snapshot.settings } });
  writeQueue(queue);

  try {
    const remaining = await flushQueue(readQueue());
    writeQueue(remaining);
    return remaining.length === 0 ? 'synced' : 'error';
  } catch {
    return 'error';
  }
}

export interface RestoreResult {
  orders: Order[];
  categories: Category[];
  items: MenuItem[];
  settings: Partial<ShopSettings> | null;
  orderCount: number;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export async function restoreFromCloud(): Promise<RestoreResult> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Cloud backup is not configured on this device');

  const [ordersRes, catsRes, itemsRes, settingsRes] = await Promise.all([
    supabase.from('benne_orders').select('*').order('date_iso', { ascending: true }),
    supabase.from('benne_state').select('value').eq('key', 'categories').maybeSingle(),
    supabase.from('benne_state').select('value').eq('key', 'items').maybeSingle(),
    supabase.from('benne_state').select('value').eq('key', 'settings').maybeSingle(),
  ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);
  const orderRows = asArray(ordersRes.data) as Array<Record<string, unknown>>;

  const orders: Order[] = orderRows.map((r) => ({
    id: String(r.id),
    tokenNumber: Number(r.token_number),
    tokenCode: String(r.token_code),
    dateISO: String(r.date_iso),
    orderType: r.order_type === 'Takeaway' ? 'Takeaway' : 'Dine-in',
    subtotal: Number(r.subtotal),
    takeawayCharge: Number(r.takeaway_charge),
    total: Number(r.total),
    paymentMethod: String(r.payment_method),
    lines: asArray(r.lines) as Order['lines'],
  }));

  return {
    orders,
    categories: asArray(catsRes.data?.value) as Category[],
    items: asArray(itemsRes.data?.value) as MenuItem[],
    settings: (settingsRes.data?.value as Partial<ShopSettings>) ?? null,
    orderCount: orders.length,
  };
}
