import { NextResponse } from 'next/server';
import {
  createGateToken,
  GATE_COOKIE_NAME,
  isGateConfigured,
  verifyGateSecret,
} from '@/lib/admin/gate';

const GATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const GATE_MAX_FAILS = 10;
const failedGateAttempts = new Map<string, number[]>();

function getIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - GATE_WINDOW_MS;
  const fresh = (failedGateAttempts.get(ip) || []).filter((t) => t > windowStart);
  if (fresh.length >= GATE_MAX_FAILS) {
    failedGateAttempts.set(ip, fresh);
    return true;
  }
  return false;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const windowStart = now - GATE_WINDOW_MS;
  const fresh = (failedGateAttempts.get(ip) || []).filter((t) => t > windowStart);
  fresh.push(now);
  failedGateAttempts.set(ip, fresh);
}

function stealthNotFound() {
  return new NextResponse('Not Found', {
    status: 404,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}

/**
 * Private Admin Gate Unlock Endpoint
 * Usage (bookmarked only on admin's private devices):
 *   GET /api/admin/gate?key=<ADMIN_GATE_SECRET>
 *
 * Returns a generic 404 for any missing/invalid key so the endpoint is indistinguishable
 * from a nonexistent route to scanners and unauthorized visitors.
 */
export async function GET(request: Request) {
  if (!isGateConfigured()) {
    return stealthNotFound();
  }

  const ip = getIp(request);
  if (isRateLimited(ip)) {
    return stealthNotFound();
  }

  const url = new URL(request.url);
  const key = url.searchParams.get('key') || '';
  const valid = await verifyGateSecret(key);

  if (!valid) {
    recordFailure(ip);
    return stealthNotFound();
  }

  failedGateAttempts.delete(ip);
  const { token, maxAge } = await createGateToken();

  const response = NextResponse.redirect(new URL('/admin/login', request.url), { status: 307 });
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');

  response.cookies.set(GATE_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge,
  });

  return response;
}

/**
 * Clears the admin gate cookie (locks the browser back to Stealth 404).
 */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(GATE_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
  return response;
}
