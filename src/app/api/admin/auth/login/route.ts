import { NextResponse } from 'next/server';
import { isAdminUser } from '@/lib/admin/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map<string, number[]>();

function getIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function checkLoginLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - LOGIN_WINDOW_MS;
  const fresh = (loginAttempts.get(ip) || []).filter((t) => t > windowStart);
  if (fresh.length >= LOGIN_MAX_ATTEMPTS) {
    loginAttempts.set(ip, fresh);
    return false;
  }
  fresh.push(now);
  loginAttempts.set(ip, fresh);
  return true;
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { ok: false, message: 'Supabase is not configured in environment variables.' },
        { status: 503 }
      );
    }

    const ip = getIp(request);
    if (!checkLoginLimit(ip)) {
      return NextResponse.json(
        { ok: false, message: 'Too many login attempts. Please wait 15 minutes and try again.' },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as
      | { email?: unknown; password?: unknown }
      | null;

    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { ok: false, message: 'Please enter a valid email and password.' },
        { status: 400 }
      );
    }

    const supabase = createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, message: 'Authentication service unavailable.' },
        { status: 503 }
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      return NextResponse.json(
        { ok: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { ok: false, message: 'Access denied: This account does not have Admin privileges.' },
        { status: 403 }
      );
    }

    // Reset rate limit on successful admin sign-in
    loginAttempts.delete(ip);

    return NextResponse.json({
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        role: 'admin',
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}
