import type { CartLine, Order, ShopSettings } from '../types';
import { formatDateTime, rupees } from './format';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function printToken(order: Order, settings: ShopSettings): void {
  const w = settings.paperWidth === 80 ? 42 : 30;
  const center = (s: string) => `<div style="text-align:center">${esc(s)}</div>`;
  const rows = order.lines
    .map((l: CartLine) => {
      const name = l.name.length > w ? l.name.slice(0, w - 1) : l.name;
      const qtyPrice = `${l.qty} x ${rupees(l.price)}`;
      const total = rupees(l.qty * l.price).padStart(w - qtyPrice.length - 1, ' ');
      return `<div style="display:flex;justify-content:space-between"><span>${esc(name)}</span><span>${esc(qtyPrice)} ${esc(total.trim())}</span></div>`;
    })
    .join('');

  const win = window.open('', '_blank', 'width=420,height=640');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(order.tokenCode)}</title>
  <style>
    @page { size: ${settings.paperWidth}mm auto; margin: 2mm; }
    html, body { margin: 0; padding: 0; }
    body { font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.4; color: #000; }
    .big { font-size: 20px; font-weight: 700; letter-spacing: 2px; }
    hr { border: none; border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; }
  </style></head><body>
  ${center(esc(settings.name.toUpperCase()))}
  <hr>
  <div class="row"><span>TOKEN</span><span class="big">${esc(order.tokenCode)}</span></div>
  <div>${esc(formatDateTime(order.dateISO))}</div>
  <hr>
  ${rows}
  <hr>
  <div class="row" style="font-weight:700"><span>TOTAL</span><span>${esc(rupees(order.total))}</span></div>
  <div class="row"><span>Payment</span><span>${esc(order.paymentType)}</span></div>
  <hr>
  ${center('Thank you!')}
  </body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

export function downloadBackup(orders: Order[]): void {
  const blob = new Blob([JSON.stringify(orders, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `benne-orders-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
