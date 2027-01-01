export interface Category {
  id: string;
  name: string;
}

export interface Variant {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  available: boolean;
  variants: Variant[];
}

export interface CartLine {
  key: string;
  itemId: string;
  variantId: string;
  name: string;
  variantName: string;
  price: number;
  qty: number;
}

export type OrderType = 'Dine-in' | 'Takeaway';

export interface Order {
  id: string;
  tokenNumber: number;
  tokenCode: string;
  dateISO: string;
  lines: CartLine[];
  orderType: OrderType;
  subtotal: number;
  takeawayCharge: number;
  total: number;
  paymentMethod: string;
}

export interface PrinterProfile {
  id: string;
  name: string;
  paperWidth: 58 | 80;
}

export interface ShopSettings {
  name: string;
  printers: PrinterProfile[];
  activePrinterId: string;
  paymentMethods: string[];
  dineInEnabled: boolean;
  takeawayEnabled: boolean;
  takeawayChargeType: 'flat' | 'percent';
  takeawayChargeValue: number;
}
