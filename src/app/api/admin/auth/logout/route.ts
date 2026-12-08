import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { GATE_COOKIE_NAME } from '@/lib/admin/gate';

export async function POST(request: Request) {
  try {
    const supabase = createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }

    const url = new URL(request.url);
    const shouldLockGate = url.searchParams.get('lock') === '1';

    const response = NextResponse.json({ ok: true, locked: shouldLockGate });
    if (shouldLockGate) {
      response.cookies.set(GATE_COOKIE_NAME, '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 0,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ ok: false, message: 'Logout failed.' }, { status: 500 });
  }
}
