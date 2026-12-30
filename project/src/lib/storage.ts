import type { Category, MenuItem, Order, ShopSettings } from '../types';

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

export function loadCategories(): Category[] {
  return loadJSON<Category[]>('categories', []);
}

export function loadItems(): MenuItem[] {
  return loadJSON<MenuItem[]>('items', []);
}

export function loadOrders(): Order[] {
  return loadJSON<Order[]>('orders', []);
}

export function loadSettings(): ShopSettings {
  return loadJSON<ShopSettings>('settings', {
    name: 'Benne',
    paperWidth: 58,
  });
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
