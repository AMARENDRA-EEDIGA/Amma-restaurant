import type {
  CartLine, Category, MenuItem, Order, PrinterProfile, ShopSettings, Variant,
} from '../types';

const PREFIX = 'benne.';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save data', err);
  }
}

export const DEFAULT_PAYMENT_METHODS = ['Cash', 'UPI'];
export const DEFAULT_PRINTERS: PrinterProfile[] = [
  { id: 'printer-1', name: 'Counter printer', paperWidth: 58 },
];

export function loadCategories(): Category[] {
  return loadJSON<Category[]>('categories', []);
}

export function loadItems(): MenuItem[] {
  const raw = loadJSON<unknown[]>('items', []);
  if (!Array.isArray(raw)) return [];
  return raw.map(migrateItem);
}

function migrateItem(raw: unknown): MenuItem {
  const legacy = raw as Partial<MenuItem> & { price?: number };
  const name = typeof legacy.name === 'string' ? legacy.name : 'Unnamed item';
  const categoryId = typeof legacy.categoryId === 'string' ? legacy.categoryId : '';
  let variants: Variant[] = Array.isArray(legacy.variants)
    ? legacy.variants.filter((v) => v && typeof v.name === 'string' && typeof v.price === 'number')
    : [];
  if (variants.length === 0) {
    variants = [{
      id: `v-${legacy.id ?? Math.random().toString(36).slice(2)}`,
      name: 'Regular',
      price: typeof legacy.price === 'number' ? legacy.price : 0,
      available: true,
    }];
  }
  return {
    id: legacy.id ?? Math.random().toString(36).slice(2),
    name,
    categoryId,
    available: legacy.available !== false,
    variants,
  };
}

export function loadOrders(): Order[] {
  const raw = loadJSON<unknown[]>('orders', []);
  if (!Array.isArray(raw)) return [];
  return raw.map(migrateOrder);
}

function migrateOrder(raw: unknown): Order {
  const legacy = raw as Partial<Order> & { paymentType?: string };
  const lines: CartLine[] = Array.isArray(legacy.lines)
    ? legacy.lines.map((l) => ({
        key: l.key ?? `${l.itemId}::${l.variantId ?? 'regular'}`,
        itemId: l.itemId,
        variantId: l.variantId ?? 'regular',
        name: l.name,
        variantName: l.variantName ?? 'Regular',
        price: l.price,
        qty: l.qty,
      }))
    : [];
  const subtotal = typeof legacy.subtotal === 'number' ? legacy.subtotal : lines.reduce((s, l) => s + l.qty * l.price, 0);
  const takeawayCharge = typeof legacy.takeawayCharge === 'number' ? legacy.takeawayCharge : 0;
  return {
    id: legacy.id ?? Math.random().toString(36).slice(2),
    tokenNumber: legacy.tokenNumber ?? 0,
    tokenCode: legacy.tokenCode ?? 'B-000',
    dateISO: legacy.dateISO ?? new Date(0).toISOString(),
    lines,
    orderType: legacy.orderType ?? 'Dine-in',
    subtotal,
    takeawayCharge,
    total: legacy.total ?? subtotal + takeawayCharge,
    paymentMethod: legacy.paymentMethod ?? legacy.paymentType ?? 'Cash',
  };
}

export function loadSettings(): ShopSettings {
  const saved = loadJSON<Partial<ShopSettings>>('settings', {});
  const printers = Array.isArray(saved.printers) && saved.printers.length > 0
    ? saved.printers
    : DEFAULT_PRINTERS;
  return {
    name: typeof saved.name === 'string' && saved.name ? saved.name : 'Benne',
    printers,
    activePrinterId: printers.some((p) => p.id === saved.activePrinterId)
      ? (saved.activePrinterId as string)
      : printers[0].id,
    paymentMethods: Array.isArray(saved.paymentMethods) && saved.paymentMethods.length > 0
      ? saved.paymentMethods
      : DEFAULT_PAYMENT_METHODS,
    dineInEnabled: saved.dineInEnabled !== false,
    takeawayEnabled: saved.takeawayEnabled !== false,
    takeawayChargeType: saved.takeawayChargeType === 'percent' ? 'percent' : 'flat',
    takeawayChargeValue: typeof saved.takeawayChargeValue === 'number' ? saved.takeawayChargeValue : 0,
  };
}

export function saveCategories(list: Category[]): void {
  saveJSON('categories', list);
}

export function saveItems(list: MenuItem[]): void {
  saveJSON('items', list);
}

export function saveOrders(list: Order[]): void {
  saveJSON('orders', list);
}

export function saveSettings(settings: ShopSettings): void {
  saveJSON('settings', settings);
}
