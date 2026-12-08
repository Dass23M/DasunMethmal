import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getAdminEmail, getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from '@/lib/supabase/config';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith('/admin');
  const isAdminApi = pathname.startsWith('/api/admin');
  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const isLoginPage = pathname === '/admin/login';
  const isLoginApi = pathname === '/api/admin/auth/login';

  if (!isSupabaseConfigured()) {
    if (isLoginPage) return NextResponse.next();
    if (isAdminApi) {
      return NextResponse.json(
        { ok: false, message: 'Supabase environment variables are not configured yet.' },
        { status: 503 }
      );
    }
    return NextResponse.redirect(new URL('/admin/login?setup=required', request.url));
  }

  if (isLoginApi) {
    return NextResponse.next();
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
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return response;
  }

  if (!user) {
    if (isAdminApi) {
      return NextResponse.json({ ok: false, message: 'Authentication required.' }, { status: 401 });
    }
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!hasAdminRole) {
    if (isAdminApi) {
      return NextResponse.json(
        { ok: false, message: 'Forbidden: Admin role required.' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/admin/login?error=unauthorized', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
