# Project memory

## Product intent & audience

- **Benne**: offline POS backup web app (Vite + React) for a restaurant, used at the counter when their Odoo POS is down. No Odoo integration, no payment gateway.
- Users: restaurant counter staff; optimized for quick, low-friction use on Android tablets and Windows computers.
- Core flow: Order → Cart → Payment (record-keeping only) → print thermal receipt token → cart clears → back to Order.
- Token numbering format `B-001`, resets daily. Prices in ₹ (₹ symbol on all amounts).
- Order types: Dine-in / Takeaway toggle; either can be enabled/disabled; takeaway charge (fixed ₹ or % of subtotal) applies to cart, total, receipt line, and is recorded per order.
- Items support **variants** (e.g. Small/Regular/Large), each with its own price and availability. Single-variant items add with one tap; multi-variant items open a price picker with per-variant steppers. Cart and receipts show "Item (Variant)".
- Payment methods are user-configurable in Settings (Cash, UPI, Card, coupons, etc.); printed on receipt, recorded per order.
- **Multiple printers**: Settings supports several printer profiles (name + 58/80mm width) with an active one selectable.
- **Availability management**: per-item and per-variant In stock / Sold out toggles; sold-out items greyed out and not addable on Order screen (no deletion needed).
- Also included: daily order history (today's total + per payment-type totals, printable token list, orders backup download), CRUD management of categories/items/variants, settings (shop name, paper width, printers, payment methods, order types, takeaway charge).

## Brand personality & voice

- Simple, dependable, utilitarian tool — a reliable fallback, not a showcase app.
- Copy is short, functional, staff-facing (e.g. "Proceed to Payment", "Confirm and Print Token").

## Visual design & UX direction

- Large touch-friendly buttons/tiles; clean layout tuned for speed at a counter on tablets/desktop.
- Order screen: horizontal category tabs, item grid showing name + price; order-type toggle on top; variant picker chips with prices; sold-out items visually greyed out.
- Sticky bottom bar on Order screen with cart item count, total, and View Cart button.
- Receipt layout mirrors thermal printer output: shop name, token number, date/time, items with variants/quantities, takeaway charge line (if applicable), total, payment type; active printer's width affects print CSS (58mm vs 80mm).
- Printing done via browser print dialog with print-specific styles; lucide-react icons only.
- All data (menu, variants, orders, settings) persisted on-device (localStorage); app must work with zero network. Keep this constraint for any new features.
- User values clean, bug-free code; data-layer migrations keep older saved orders/settings working across upgrades (normalize legacy order shapes on load).

## Decisions, constraints & rationale

- Stack per `.bolt/prompt`: JSX, Tailwind, lucide-react, `@/` alias; no extra UI/icon packages added.
- Offline-first: local device storage over any online DB since the app is a downtime fallback.
- Payment selection is record-keeping only — no gateway integration by design; methods are configurable, not hardcoded.
- Variants modeled at the data layer with per-variant price + availability; legacy single-price items migrate to a default variant automatically.
- Takeaway charge supports fixed ₹ or percentage; printed as its own receipt line only when applicable.
- Token sequence resets daily; history/totals scoped per day with a full-orders backup download.
- Shop name, printers, payment methods, order types, and takeaway charge are user-configurable in Settings rather than hardcoded.

## Open questions & assumptions

- Assumed single counter/device per day for token sequencing — no cross-device sync; verify this holds in practice.
- Print flow relies on the browser/system print dialog; physical output of variant names and takeaway-charge line untested on the thermal printer — needs a test print.
- Backup is a manual download only; no restore/import flow yet — ask if needed.
- Token prefix is hardcoded to `B-`; confirm whether it should be configurable.
- GST/tax lines, discounts, or table numbers not included — confirm if needed later.
- Whether payment methods or printers should also be scoped per device or shared conceptually — single-device assumption for now.