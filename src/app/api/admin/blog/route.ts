import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const { data, error } = await db
    .from('blog_posts')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, posts: data || [] });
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
    return NextResponse.json({ ok: false, message: 'Post title is required.' }, { status: 400 });
  }

  const slug =
    typeof body.slug === 'string' && body.slug.trim()
      ? slugify(body.slug)
      : slugify(body.title) || `post-${Date.now()}`;

  const coverImage =
    typeof body.cover_image === 'string' && body.cover_image.trim()
      ? body.cover_image.trim()
      : '/images/cover_bg_2.png';

  const payload = {
    slug,
    title: body.title.trim(),
    description: typeof body.description === 'string' ? body.description.trim() : '',
    content: typeof body.content === 'string' ? body.content.trim() : '',
    author:
      typeof body.author === 'string' && body.author.trim()
        ? body.author.trim()
        : 'Dasun Methmal',
    published_date:
      typeof body.published_date === 'string' && body.published_date.trim()
        ? body.published_date.trim()
        : new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    read_time:
      typeof body.read_time === 'string' && body.read_time.trim()
        ? body.read_time.trim()
        : '4 min read',
    category_label:
      typeof body.category_label === 'string' && body.category_label.trim()
        ? body.category_label.trim()
        : 'Design & Engineering',
    cover_image: coverImage,
    hero_image:
      typeof body.hero_image === 'string' && body.hero_image.trim()
        ? body.hero_image.trim()
        : coverImage,
    tools: Array.isArray(body.tools) ? body.tools.map(String).filter(Boolean) : [],
    published: typeof body.published === 'boolean' ? body.published : true,
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : 0,
  };

  const { data, error } = await db
    .from('blog_posts')
    .upsert(payload, { onConflict: 'slug' })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath(`/blog/${slug}`);
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ ok: true, post: data });
}

export async function DELETE(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug')?.trim();
  if (!slug) {
    return NextResponse.json({ ok: false, message: 'Missing post slug.' }, { status: 400 });
  }

  const { error } = await db.from('blog_posts').delete().eq('slug', slug);
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath(`/blog/${slug}`);
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ ok: true });
}
