import type { CartLine, Order, ShopSettings } from '../types';
import { formatDateTime, rupees } from './format';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function lineRow(l: CartLine, w: number): string {
  const label = l.variantName === 'Regular' ? l.name : `${l.name} (${l.variantName})`;
  const name = label.length > w ? label.slice(0, w - 1) : label;
  const qtyPrice = `${l.qty} x ${rupees(l.price)}`;
  const total = rupees(l.qty * l.price).padStart(w - qtyPrice.length - 1, ' ');
  return `<div style="display:flex;justify-content:space-between"><span>${esc(name)}</span><span>${esc(qtyPrice)} ${esc(total.trim())}</span></div>`;
}

export function printToken(order: Order, settings: ShopSettings): void {
  const printer = settings.printers.find((p) => p.id === settings.activePrinterId) ?? settings.printers[0];
  const width = printer?.paperWidth === 80 ? 42 : 30;
  const center = (s: string) => `<div style="text-align:center">${esc(s)}</div>`;
  const rows = order.lines.map((l) => lineRow(l, width)).join('');

  const chargeRow = order.takeawayCharge > 0
    ? `<div class="row"><span>Takeaway charge</span><span>${esc(rupees(order.takeawayCharge))}</span></div>`
    : '';

  const win = window.open('', '_blank', 'width=420,height=640');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(order.tokenCode)}</title>
  <style>
    @page { size: ${printer?.paperWidth ?? 58}mm auto; margin: 2mm; }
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
  <div>${esc(order.orderType.toUpperCase())}</div>
  <hr>
  ${rows}
  <hr>
  <div class="row"><span>Subtotal</span><span>${esc(rupees(order.subtotal))}</span></div>
  ${chargeRow}
  <div class="row" style="font-weight:700"><span>TOTAL</span><span>${esc(rupees(order.total))}</span></div>
  <div class="row"><span>Payment</span><span>${esc(order.paymentMethod)}</span></div>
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
