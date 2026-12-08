import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { getAdminEmail, isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Verifies whether an authenticated Supabase user holds the Admin role.
 * Checks JWT app_metadata.role === 'admin' (immutable by clients) OR configured ADMIN_EMAIL.
 */
export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === 'admin') return true;

  const adminEmail = getAdminEmail();
  if (adminEmail && user.email?.toLowerCase() === adminEmail) {
    return true;
  }

  return false;
}

/**
 * Defense-in-depth server guard for all /api/admin/* endpoints.
 * Re-validates the session directly against Supabase Auth on every request.
 */
export async function requireAdminApi(): Promise<
  { user: User; errorResponse: null } | { user: null; errorResponse: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          ok: false,
          message:
            'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to .env.local.',
        },
        { status: 503 }
      ),
    };
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { ok: false, message: 'Authentication service unavailable.' },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { ok: false, message: 'Authentication required.' },
        { status: 401 }
      ),
    };
  }

  if (!isAdminUser(user)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { ok: false, message: 'Forbidden: Admin role required.' },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

/**
 * Server Component helper to retrieve the verified admin user (or null).
 */
export async function getVerifiedAdminUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return isAdminUser(user) ? user : null;
}
