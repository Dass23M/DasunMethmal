import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from './config';

/**
 * Cookie-aware Supabase SSR client for Server Components and Route Handlers.
 */
export function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = cookies();

  return createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: 'lax',
              secure: process.env.NODE_ENV === 'production',
            });
          });
        } catch {
          // Server Components cannot mutate cookies during render; middleware refreshes sessions.
        }
      },
    },
  });
}

/**
 * Privileged server-only Supabase client (bypasses RLS).
 * ONLY call after requireAdmin() or inside trusted server endpoints like /api/contact.
 */
export function createSupabaseAdminClient() {
  if (!isServiceRoleConfigured()) return null;

  return createClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
