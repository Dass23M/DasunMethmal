import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json(
      { ok: false, message: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' },
      { status: 503 }
    );
  }

  const { data, error } = await db
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, messages: data || [] });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as
    | { id?: string; status?: string }
    | null;

  const id = body?.id?.trim();
  const status = body?.status?.trim();

  if (!id || !status || !['unread', 'read', 'archived'].includes(status)) {
    return NextResponse.json({ ok: false, message: 'Invalid id or status.' }, { status: 400 });
  }

  const { data, error } = await db
    .from('contact_messages')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: data });
}

export async function DELETE(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ ok: false, message: 'Missing message id.' }, { status: 400 });
  }

  const { error } = await db.from('contact_messages').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
