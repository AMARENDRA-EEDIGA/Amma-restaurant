/*
# Create Benne cloud backup tables

## 1. Purpose
Benne is an offline-first POS backup app. All data lives on the device (localStorage)
so the app works with zero internet. This migration adds a cloud backup layer:
the same data is mirrored to Supabase in the background, and can be restored
onto a new or cleared device. The device copy stays the source of truth for
day-to-day operation.

## 2. New Tables
- `benne_orders`
  - `id` (text, primary key) — client-generated order id (matches local id)
  - `token_number` (integer) — daily sequence number
  - `token_code` (text) — display token, e.g. "B-001"
  - `date_iso` (timestamptz) — when the order was placed
  - `order_type` (text) — "Dine-in" or "Takeaway"
  - `subtotal` (numeric 12,2) — sum of line items before takeaway charge
  - `takeaway_charge` (numeric 12,2) — takeaway charge applied (0 if none)
  - `total` (numeric 12,2) — subtotal + takeaway charge
  - `payment_method` (text) — user-configured method label (Cash, UPI, ...)
  - `lines` (jsonb) — ordered items with variant, quantity, unit price
  - `created_at` (timestamptz)
- `benne_state`
  - `key` (text, primary key) — snapshot key: "categories" | "items" | "settings"
  - `value` (jsonb) — full snapshot of that data from the device
  - `updated_at` (timestamptz)

## 3. Indexes
- `benne_orders_date_iso_idx` on `benne_orders(date_iso)` for date-range reads.

## 4. Security
- RLS enabled on both tables.
- This app is single-tenant with NO sign-in: the entire dataset is intentionally
  shared between the shop's own devices. Policies target `anon, authenticated`
  with USING/WITH CHECK (true), which is acceptable here because the data is
  intentionally public within this single shop's project (documented per the
  skill's single-tenant exception). Data is operational (orders/menu), not
  personal data.
- CRUD granted to `anon` and `authenticated` (the anon-key frontend reads/writes);
  `service_role` is granted full access for any future server-side maintenance.
- Orders are upserted by client id, so re-pushing the same order is idempotent.
*/

CREATE TABLE IF NOT EXISTS benne_orders (
  id text PRIMARY KEY,
  token_number integer NOT NULL,
  token_code text NOT NULL,
  date_iso timestamptz NOT NULL,
  order_type text NOT NULL DEFAULT 'Dine-in',
  subtotal numeric(12,2) NOT NULL DEFAULT 0,
  takeaway_charge numeric(12,2) NOT NULL DEFAULT 0,
  total numeric(12,2) NOT NULL DEFAULT 0,
  payment_method text NOT NULL DEFAULT 'Cash',
  lines jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS benne_orders_date_iso_idx ON benne_orders (date_iso);

CREATE TABLE IF NOT EXISTS benne_state (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE benne_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE benne_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON benne_orders TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON benne_state TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_benne_orders" ON benne_orders;
CREATE POLICY "anon_select_benne_orders"
ON benne_orders FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_insert_benne_orders" ON benne_orders;
CREATE POLICY "anon_insert_benne_orders"
ON benne_orders FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_benne_orders" ON benne_orders;
CREATE POLICY "anon_update_benne_orders"
ON benne_orders FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_benne_orders" ON benne_orders;
CREATE POLICY "anon_delete_benne_orders"
ON benne_orders FOR DELETE
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_select_benne_state" ON benne_state;
CREATE POLICY "anon_select_benne_state"
ON benne_state FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_insert_benne_state" ON benne_state;
CREATE POLICY "anon_insert_benne_state"
ON benne_state FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_benne_state" ON benne_state;
CREATE POLICY "anon_update_benne_state"
ON benne_state FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_benne_state" ON benne_state;
CREATE POLICY "anon_delete_benne_state"
ON benne_state FOR DELETE
TO anon, authenticated
USING (true);
