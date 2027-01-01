import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type BenneOrderRow = {
  id: string;
  token_number: number;
  token_code: string;
  date_iso: string;
  order_type: string;
  subtotal: number;
  takeaway_charge: number;
  total: number;
  payment_method: string;
  lines: unknown;
  created_at?: string;
};

export type BenneStateRow = {
  key: string;
  value: unknown;
  updated_at?: string;
};

export type Database = {
  public: {
    Tables: {
      benne_orders: {
        Row: BenneOrderRow;
        Insert: BenneOrderRow;
        Update: Partial<BenneOrderRow>;
        Relationships: [];
      };
      benne_state: {
        Row: BenneStateRow;
        Insert: BenneStateRow;
        Update: Partial<BenneStateRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

let cachedUrl: string | null = null;
let cachedKey: string | null = null;
let client: SupabaseClient<Database> | null = null;

function resolveEnv(): { url: string; key: string } | null {
  if (cachedUrl && cachedKey) return { url: cachedUrl, key: cachedKey };
  try {
    // Vite injects these at build time; declared in src/vite-env.d.ts
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (typeof url === 'string' && url && typeof key === 'string' && key) {
      cachedUrl = url;
      cachedKey = key;
      return { url, key };
    }
  } catch {
    // import.meta.env unavailable — stay offline
  }
  return null;
}

export function getSupabase() {
  if (client) return client;
  const env = resolveEnv();
  if (!env) return null;
  try {
    client = createClient<Database>(env.url, env.key, {
      auth: { persistSession: false },
    });
    return client;
  } catch {
    return null;
  }
}
