import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const { data, error } = await db
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, projects: data || [] });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.title !== 'string' || !body.title.trim()) {
    return NextResponse.json({ ok: false, message: 'Project title is required.' }, { status: 400 });
  }

  const id =
    typeof body.id === 'string' && body.id.trim()
      ? slugifyId(body.id)
      : slugifyId(body.title) || `project-${Date.now()}`;

  const coverImage =
    typeof body.cover_image === 'string' && body.cover_image.trim()
      ? body.cover_image.trim()
      : '/images/cover_bg_2.png';

  const gallery = Array.isArray(body.gallery_images)
    ? body.gallery_images.map(String).filter(Boolean)
    : [coverImage];

  const payload = {
    id,
    title: body.title.trim(),
    subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : '',
    category_label:
      typeof body.category_label === 'string' && body.category_label.trim()
        ? body.category_label.trim()
        : 'Web Development',
    categories:
      typeof body.categories === 'string' && body.categories.trim()
        ? body.categories.trim()
        : 'web',
    role: typeof body.role === 'string' ? body.role.trim() : 'Full-Stack Developer',
    client: typeof body.client === 'string' ? body.client.trim() : '',
    project_date: typeof body.project_date === 'string' ? body.project_date.trim() : '2025',
    visit_url: typeof body.visit_url === 'string' ? body.visit_url.trim() : '',
    github_url: typeof body.github_url === 'string' ? body.github_url.trim() : '',
    cover_image: coverImage,
    gallery_images: gallery.length > 0 ? gallery : [coverImage],
    tech_stack: Array.isArray(body.tech_stack)
      ? body.tech_stack.map(String).filter(Boolean)
      : [],
    description1: typeof body.description1 === 'string' ? body.description1.trim() : '',
    description2: typeof body.description2 === 'string' ? body.description2.trim() : '',
    highlights: Array.isArray(body.highlights) ? body.highlights : [],
    my_contributions: Array.isArray(body.my_contributions)
      ? body.my_contributions.map(String).filter(Boolean)
      : [],
    key_features: Array.isArray(body.key_features)
      ? body.key_features.map(String).filter(Boolean)
      : [],
    featured: typeof body.featured === 'boolean' ? body.featured : true,
    published: typeof body.published === 'boolean' ? body.published : true,
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : 0,
  };

  const { data, error } = await db
    .from('projects')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  revalidatePath('/works');
  revalidatePath(`/portfolio/${id}`);
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ ok: true, project: data });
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
    return NextResponse.json({ ok: false, message: 'Missing project id.' }, { status: 400 });
  }

  const { error } = await db.from('projects').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  revalidatePath('/works');
  revalidatePath(`/portfolio/${id}`);
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ ok: true });
}
