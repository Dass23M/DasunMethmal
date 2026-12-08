import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import {
  getAdminEmail,
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from '@/lib/supabase/config';
import { GATE_COOKIE_NAME, isGateConfigured, verifyGateToken } from '@/lib/admin/gate';

function applyPrivateHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith('/admin');
  const isAdminApi = pathname.startsWith('/api/admin');
  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  // Allow the private gate unlock endpoint to perform its own constant-time check
  if (pathname === '/api/admin/gate') {
    return NextResponse.next();
  }

  // Layer 1: Stealth 404 Gate (blocks public discovery of /admin and /admin/login)
  if (isGateConfigured()) {
    const gateCookie = request.cookies.get(GATE_COOKIE_NAME)?.value;
    const hasValidGate = await verifyGateToken(gateCookie);

    if (!hasValidGate) {
      if (isAdminApi) {
        return new NextResponse('Not Found', {
          status: 404,
          headers: {
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
          },
        });
      }

      // Rewrite to a non-existent internal path so Next.js serves the branded 404 page
      // with HTTP 404 status and zero redirect or hint that /admin exists.
      const stealthRes = NextResponse.rewrite(new URL('/__not_found__', request.url));
      return applyPrivateHeaders(stealthRes);
    }
  }

  const isLoginPage = pathname === '/admin/login';
  const isLoginApi = pathname === '/api/admin/auth/login';

  if (!isSupabaseConfigured()) {
    if (isLoginPage) return applyPrivateHeaders(NextResponse.next());
    if (isAdminApi) {
      return applyPrivateHeaders(
        NextResponse.json(
          { ok: false, message: 'Supabase environment variables are not configured yet.' },
          { status: 503 }
        )
      );
    }
    return applyPrivateHeaders(
      NextResponse.redirect(new URL('/admin/login?setup=required', request.url))
    );
  }

  if (isLoginApi) {
    return applyPrivateHeaders(NextResponse.next());
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
          })
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = getAdminEmail();
  const hasAdminRole =
    Boolean(user) &&
    (user?.app_metadata?.role === 'admin' ||
      (Boolean(adminEmail) && user?.email?.toLowerCase() === adminEmail));

  if (isLoginPage) {
    if (hasAdminRole) {
      return applyPrivateHeaders(NextResponse.redirect(new URL('/admin', request.url)));
    }
    return applyPrivateHeaders(response);
  }

  if (!user) {
    if (isAdminApi) {
      return applyPrivateHeaders(
        NextResponse.json({ ok: false, message: 'Authentication required.' }, { status: 401 })
      );
    }
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return applyPrivateHeaders(NextResponse.redirect(loginUrl));
  }

  if (!hasAdminRole) {
    if (isAdminApi) {
      return applyPrivateHeaders(
        NextResponse.json(
          { ok: false, message: 'Forbidden: Admin role required.' },
          { status: 403 }
        )
      );
    }
    return applyPrivateHeaders(
      NextResponse.redirect(new URL('/admin/login?error=unauthorized', request.url))
    );
  }

  return applyPrivateHeaders(response);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
