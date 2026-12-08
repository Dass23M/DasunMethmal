import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { DEFAULT_SITE_SETTINGS } from '@/lib/cms/queries';

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const [settingsRes, testimonialsRes] = await Promise.all([
    db.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    db.from('testimonials').select('*').order('sort_order', { ascending: true }),
  ]);

  return NextResponse.json({
    ok: true,
    settings: settingsRes.data || DEFAULT_SITE_SETTINGS,
    testimonials: testimonialsRes.data || [],
  });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ ok: false, message: 'Invalid settings payload.' }, { status: 400 });
  }

  const payload = {
    id: 1,
    available_for_projects:
      typeof body.available_for_projects === 'boolean'
        ? body.available_for_projects
        : DEFAULT_SITE_SETTINGS.available_for_projects,
    availability_label:
      typeof body.availability_label === 'string' && body.availability_label.trim()
        ? body.availability_label.trim()
        : DEFAULT_SITE_SETTINGS.availability_label,
    tagline:
      typeof body.tagline === 'string' && body.tagline.trim()
        ? body.tagline.trim()
        : DEFAULT_SITE_SETTINGS.tagline,
    contact_email:
      typeof body.contact_email === 'string' && body.contact_email.trim()
        ? body.contact_email.trim()
        : DEFAULT_SITE_SETTINGS.contact_email,
    phone:
      typeof body.phone === 'string' && body.phone.trim()
        ? body.phone.trim()
        : DEFAULT_SITE_SETTINGS.phone,
    location:
      typeof body.location === 'string' && body.location.trim()
        ? body.location.trim()
        : DEFAULT_SITE_SETTINGS.location,
    github_url: typeof body.github_url === 'string' ? body.github_url.trim() : DEFAULT_SITE_SETTINGS.github_url,
    linkedin_url:
      typeof body.linkedin_url === 'string' ? body.linkedin_url.trim() : DEFAULT_SITE_SETTINGS.linkedin_url,
    instagram_url:
      typeof body.instagram_url === 'string' ? body.instagram_url.trim() : DEFAULT_SITE_SETTINGS.instagram_url,
    tiktok_url: typeof body.tiktok_url === 'string' ? body.tiktok_url.trim() : DEFAULT_SITE_SETTINGS.tiktok_url,
    facebook_url:
      typeof body.facebook_url === 'string' ? body.facebook_url.trim() : DEFAULT_SITE_SETTINGS.facebook_url,
  };

  const { data, error } = await db
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/contact');

  return NextResponse.json({ ok: true, settings: data });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.name !== 'string' || typeof body.quote !== 'string') {
    return NextResponse.json(
      { ok: false, message: 'Testimonial name and quote are required.' },
      { status: 400 }
    );
  }

  const row = {
    name: body.name.trim(),
    role_tag: typeof body.role_tag === 'string' ? body.role_tag.trim() : 'CLIENT',
    position: typeof body.position === 'string' ? body.position.trim() : '',
    quote: body.quote.trim(),
    image:
      typeof body.image === 'string' && body.image.trim()
        ? body.image.trim()
        : '/images/person_man_1.jpg',
    pos_top: typeof body.pos_top === 'string' ? body.pos_top.trim() : '25%',
    pos_left: typeof body.pos_left === 'string' ? body.pos_left.trim() : '20%',
    published: typeof body.published === 'boolean' ? body.published : true,
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : 0,
  };

  const query =
    typeof body.id === 'string' && body.id.trim()
      ? db.from('testimonials').update(row).eq('id', body.id.trim()).select().single()
      : db.from('testimonials').insert(row).select().single();

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  return NextResponse.json({ ok: true, testimonial: data });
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
    return NextResponse.json({ ok: false, message: 'Missing testimonial id.' }, { status: 400 });
  }

  const { error } = await db.from('testimonials').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
