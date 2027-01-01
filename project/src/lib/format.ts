import type { Order } from '../types';

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isSameDay(iso: string, key: string): boolean {
  return todayKey(new Date(iso)) === key;
}

export function ordersToday(orders: Order[]): Order[] {
  const key = todayKey();
  return orders.filter((o) => isSameDay(o.dateISO, key));
}

export function nextTokenNumber(orders: Order[]): number {
  const todays = ordersToday(orders);
  if (todays.length === 0) return 1;
  return Math.max(...todays.map((o) => o.tokenNumber)) + 1;
}

export function tokenCode(n: number): string {
  return `B-${String(n).padStart(3, '0')}`;
}

export function rupees(n: number): string {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function sanitizeText(value: string): string {
  return value.replace(/[<>&"']/g, '').trim();
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function takeawayCharge(
  subtotal: number,
  chargeType: 'flat' | 'percent',
  chargeValue: number,
): number {
  if (chargeValue <= 0) return 0;
  return round2(chargeType === 'percent' ? (subtotal * chargeValue) / 100 : chargeValue);
}
