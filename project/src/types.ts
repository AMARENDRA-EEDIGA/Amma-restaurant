export interface Category {
  id: string;
  name: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  available: boolean;
}

export interface CartLine {
  itemId: string;
  name: string;
  price: number;
  qty: number;
}

export type PaymentType = 'Cash' | 'UPI';

export interface Order {
  id: string;
  tokenNumber: number;
  tokenCode: string;
  dateISO: string;
  lines: CartLine[];
  total: number;
  paymentType: PaymentType;
}

export interface ShopSettings {
  name: string;
  paperWidth: 58 | 80;
}

export interface DaySummary {
  total: number;
  cash: number;
  upi: number;
  orderCount: number;
}
