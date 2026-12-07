import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The connection to the Supabase database. The address and publishable key
// come from .env.local (never written into the code).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!url || !key) {
    throw new Error("Supabase isn't set up yet. Add the address and key to .env.local.");
  }
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}
