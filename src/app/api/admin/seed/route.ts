import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { portfolioItems, portfolioSingles } from '@/data/portfolio';
import { blogPosts } from '@/data/blog';
import { DEFAULT_SITE_SETTINGS, DEFAULT_TESTIMONIALS } from '@/lib/cms/queries';

/**
 * One-click idempotent importer: seeds existing static portfolio projects,
 * blog posts, testimonials, and site settings into Supabase tables.
 */
export async function POST() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json(
      { ok: false, message: 'SUPABASE_SERVICE_ROLE_KEY is required to seed data.' },
      { status: 503 }
    );
  }

  try {
    const projectRows = portfolioSingles.map((single, idx) => {
      const card = portfolioItems.find((p) => String(p.id) === String(single.id));
      return {
        id: single.id,
        title: single.title,
        subtitle: single.subtitle,
        category_label: card?.categories || 'Web Development',
        categories: card?.categories || 'web',
        role: single.role,
        client: single.client,
        project_date: single.date,
        visit_url: single.visitUrl,
        github_url: single.githubUrl,
        cover_image: card?.image || single.images[0] || '/images/cover_bg_2.png',
        gallery_images: single.images,
        tech_stack: single.techStack,
        description1: single.description1,
        description2: single.description2,
        highlights: single.highlights || [],
        my_contributions: single.myContributions || [],
        key_features: single.keyFeatures || [],
        featured: true,
        published: true,
        sort_order: idx + 1,
      };
    });

    const blogRows = blogPosts.map((post, idx) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      content: post.content,
      author: post.author,
      published_date: post.date,
      read_time: post.readTime,
      category_label: post.categoryLabel,
      cover_image: post.image,
      hero_image: post.heroImage || post.image,
      tools: post.tools,
      published: true,
      sort_order: idx + 1,
    }));

    const [projRes, blogRes, settingsRes] = await Promise.all([
      db.from('projects').upsert(projectRows, { onConflict: 'id' }),
      db.from('blog_posts').upsert(blogRows, { onConflict: 'slug' }),
      db.from('site_settings').upsert(DEFAULT_SITE_SETTINGS, { onConflict: 'id' }),
    ]);

    if (projRes.error) throw projRes.error;
    if (blogRes.error) throw blogRes.error;
    if (settingsRes.error) throw settingsRes.error;

    // Seed testimonials only if table is empty (avoid duplicate UUID rows on re-seed)
    const { count } = await db
      .from('testimonials')
      .select('id', { count: 'exact', head: true });

    let testimonialsSeeded = 0;
    if (!count || count === 0) {
      const tRows = DEFAULT_TESTIMONIALS.map((t) => ({
        name: t.name,
        role_tag: t.role_tag,
        position: t.position,
        quote: t.quote,
        image: t.image,
        pos_top: t.pos_top,
        pos_left: t.pos_left,
        published: t.published,
        sort_order: t.sort_order,
      }));
      const { error: tErr } = await db.from('testimonials').insert(tRows);
      if (tErr) throw tErr;
      testimonialsSeeded = tRows.length;
    }

    revalidatePath('/');
    revalidatePath('/works');
    revalidatePath('/blog');
    revalidatePath('/about');

    return NextResponse.json({
      ok: true,
      seeded: {
        projects: projectRows.length,
        blogPosts: blogRows.length,
        testimonials: testimonialsSeeded,
        siteSettings: 1,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : 'Seed failed.' },
      { status: 500 }
    );
  }
}
