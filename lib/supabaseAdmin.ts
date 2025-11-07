/**
 * --- filename: lib/supabaseAdmin.ts ---
 * Phase: 2
 * Status: Modified
 * Purpose: Make admin client creation lazy to avoid throwing at module import time
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

let _supabaseAdmin: SupabaseClient<Database> | null = null;

/**
 * Create (and cache) a Supabase admin client. This is lazy — we only perform
 * environment validation and instantiate the client when this function is
 * called at runtime. That prevents throwing on module import.
 */
export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (typeof window !== 'undefined') {
    throw new Error('supabaseAdmin can only be used server-side');
  }

  if (_supabaseAdmin) return _supabaseAdmin;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
  }
  if (!key) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
  }

  _supabaseAdmin = createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return _supabaseAdmin;
}
