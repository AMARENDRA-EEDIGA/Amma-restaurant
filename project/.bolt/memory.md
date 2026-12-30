# Project memory

## Product intent & audience

- **Benne**: offline POS backup web app (Vite + React) for a restaurant, used at the counter when their Odoo POS is down. No Odoo integration, no payment gateway.
- Users: restaurant counter staff; optimized for quick, low-friction use on Android tablets and Windows computers.
- Core flow: Order → Cart → Payment (Cash/UPI recorded only) → print thermal receipt token → cart clears → back to Order.
- Token numbering format `B-001`, resets daily. Prices in ₹ (₹ symbol on all amounts).
- Also included: daily order history (today's total + per payment-type totals, printable token list, orders backup download), CRUD management of categories/items, and settings for shop name + paper width (58mm or 80mm).

## Brand personality & voice

- Simple, dependable, utilitarian tool — a reliable fallback, not a showcase app.
- Copy is short, functional, staff-facing (e.g. "Proceed to Payment", "Confirm and Print Token").

## Visual design & UX direction

- Large touch-friendly buttons/tiles; clean layout tuned for speed at a counter on tablets/desktop.
- Order screen: horizontal category tabs on top, item grid showing name + price; +/− steppers directly on tiles.
- Sticky bottom bar on Order screen with cart item count, total, and View Cart button.
- Receipt/token layout mirrors thermal printer output: shop name, token number, date/time, items with quantities, total, payment type; paper width setting affects print CSS (58mm vs 80mm).
- Printing done via browser print dialog with print-specific styles; original uses lucide-react icons only.
- All data (menu, orders, settings) persisted on-device (localStorage); app must work with zero network. Keep this constraint for any new features.

## Decisions, constraints & rationale

- Stack per `.bolt/prompt`: JSX, Tailwind, lucide-react, `@/` alias; no extra UI/icon packages added.
- Offline-first: deliberately chose local device storage over any online DB since the app is a downtime fallback.
- Payment type selection is record-keeping only (Cash vs UPI) — no gateway integration by design.
- Token sequence resets daily; history/totals scoped per day with a full-orders backup download for record-keeping.
- Shop name and paper width are user-configurable in Settings rather than hardcoded.

## Open questions & assumptions

- Assumed single counter/device per day for token sequencing — no cross-device sync; verify this holds in practice.
- Print flow relies on the browser/system print dialog to a thermal printer; exact printer behavior (drivers, margins) on Android tablets untested — may need tuning.
- Backup is a manual download only; no automatic backup or restore/import flow yet — ask if import/restore is needed.
- Token prefix is hardcoded to `B-`; confirm whether it should be configurable.
- GST/tax lines, discounts, or table numbers not included — confirm if needed later.