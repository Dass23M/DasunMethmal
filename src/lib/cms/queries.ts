import { portfolioItems, portfolioSingles, type PortfolioItem, type PortfolioSingle } from '@/data/portfolio';
import { blogPosts, draftBlogPosts, type BlogPost } from '@/data/blog';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface SiteSettings {
  id: number;
  available_for_projects: boolean;
  availability_label: string;
  tagline: string;
  contact_email: string;
  phone: string;
  location: string;
  github_url: string;
  linkedin_url: string;
  instagram_url: string;
  tiktok_url: string;
  facebook_url: string;
}

export interface TestimonialRecord {
  id: string;
  name: string;
  role_tag: string;
  position: string;
  quote: string;
  image: string;
  pos_top: string;
  pos_left: string;
  published: boolean;
  sort_order: number;
}

export type BlogPostWithContent = BlogPost;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  available_for_projects: true,
  availability_label: 'OPEN FOR NEW PROJECTS',
  tagline: "LET'S CREATE SOMETHING REMARKABLE TOGETHER.",
  contact_email: 'dasunmethmal23@gmail.com',
  phone: '+94 70 3056 192',
  location: 'COLOMBO, SRI LANKA · WORLDWIDE',
  github_url: 'https://github.com/Dass23M',
  linkedin_url: 'https://www.linkedin.com/in/dasun-methmal-607333230',
  instagram_url: 'https://www.instagram.com/_dase23_',
  tiktok_url: 'https://www.tiktok.com/@dcode33',
  facebook_url: 'https://www.facebook.com/share/19NZDkGEqc',
};

export const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 'default-1',
    role_tag: 'FOUNDER OF TRAINMATE',
    quote:
      'Working with Methmal completely transformed our digital presence. His strategic thinking, attention to detail and engineering execution helped us ship fast.',
    name: 'George El Nachar',
    position: 'FOUNDER, TRAINMATE · DUBAI',
    image: '/images/person_man_1.jpg',
    pos_top: '20%',
    pos_left: '14%',
    published: true,
    sort_order: 1,
  },
  {
    id: 'default-2',
    role_tag: 'LEAD AT STUDIO CRAFT',
    quote:
      'Methmal’s attention to detail and creative direction exceeded expectations. The crisp layout and smooth interactions elevated our entire product.',
    name: 'Sarah Jenkins',
    position: 'DESIGN LEAD, STUDIO CRAFT · LONDON',
    image: '/images/person_woman_1.jpg',
    pos_top: '52%',
    pos_left: '10%',
    published: true,
    sort_order: 2,
  },
  {
    id: 'default-3',
    role_tag: 'CEO OF NEXA TECH',
    quote:
      'Working with Methmal was an incredible experience. Technical precision, clean architecture, and sharp visual layouts brought our vision to life seamlessly.',
    name: 'Alexander Wright',
    position: 'CEO, NEXA TECH · SAN FRANCISCO',
    image: '/images/person_man_2.jpg',
    pos_top: '66%',
    pos_left: '48%',
    published: true,
    sort_order: 3,
  },
  {
    id: 'default-4',
    role_tag: 'DIRECTOR AT VELOCE',
    quote:
      'Outstanding full-stack engineering quality and design vision. Methmal delivered our web platform on time with buttery-smooth performance throughout.',
    name: 'Elena Rostova',
    position: 'PRODUCT DIRECTOR, VELOCE · BERLIN',
    image: '/images/person_woman_2.jpg',
    pos_top: '32%',
    pos_left: '52%',
    published: true,
    sort_order: 4,
  },
];

function getReadClient() {
  if (!isSupabaseConfigured()) return null;
  return createSupabaseAdminClient() || createSupabaseServerClient();
}

export async function getPublicProjects(): Promise<PortfolioItem[]> {
  try {
    const supabase = getReadClient();
    if (!supabase) return portfolioItems;

    const { data, error } = await supabase
      .from('projects')
      .select('id, title, category_label, categories, cover_image')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) return portfolioItems;

    return data.map((row, idx) => ({
      id: Number.isFinite(Number(row.id)) ? Number(row.id) : idx + 1,
      title: row.title,
      categories: row.category_label || row.categories || 'Web Development',
      image: row.cover_image || '/images/cover_bg_2.png',
      href: `/portfolio/${row.id}`,
    }));
  } catch {
    return portfolioItems;
  }
}

export async function getPublicProjectSingles(): Promise<PortfolioSingle[]> {
  try {
    const supabase = getReadClient();
    if (!supabase) return portfolioSingles;

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) return portfolioSingles;

    return data.map((row) => ({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle || '',
      date: row.project_date || '2025',
      role: row.role || 'Full-Stack Developer',
      client: row.client || '',
      visitUrl: row.visit_url || '#',
      githubUrl: row.github_url || 'https://github.com/Dass23M',
      images:
        Array.isArray(row.gallery_images) && row.gallery_images.length > 0
          ? row.gallery_images
          : [row.cover_image || '/images/cover_bg_2.png'],
      description1: row.description1 || '',
      description2: row.description2 || '',
      techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
      highlights: Array.isArray(row.highlights) ? row.highlights : [],
      myContributions: Array.isArray(row.my_contributions) ? row.my_contributions : [],
      keyFeatures: Array.isArray(row.key_features) ? row.key_features : [],
    }));
  } catch {
    return portfolioSingles;
  }
}

export async function getPublicBlogPosts(): Promise<BlogPostWithContent[]> {
  try {
    const supabase = getReadClient();
    if (!supabase) return blogPosts;

    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) return blogPosts;

    const allKnownPosts = [...blogPosts, ...draftBlogPosts];

    return data.map((row, idx) => {
      const staticMatch = allKnownPosts.find((p) => p.slug === row.slug);
      return {
        id: idx + 1,
        slug: row.slug,
        title: row.title,
        seoTitle: staticMatch?.seoTitle,
        category: staticMatch?.category || ('engineering' as const),
        description: row.description || '',
        content: row.content || staticMatch?.content || '',
        author: row.author || 'Dasun Methmal',
        date: row.published_date || staticMatch?.date || 'Dec 2026',
        publishedIso:
          staticMatch?.publishedIso ||
          (typeof row.created_at === 'string'
            ? row.created_at.slice(0, 10)
            : '2026-12-01'),
        readTime: row.read_time || staticMatch?.readTime || '5 min read',
        image: row.cover_image || '/images/cover_bg_2.png',
        heroImage: row.hero_image || row.cover_image || '/images/cover_bg_2.png',
        categoryLabel: row.category_label || 'Engineering',
        tools: Array.isArray(row.tools) ? row.tools : [],
        keywords:
          staticMatch?.keywords ||
          (Array.isArray(row.tools) ? row.tools : []),
        keyTakeaways: staticMatch?.keyTakeaways,
        faqs: staticMatch?.faqs,
      };
    });
  } catch {
    return blogPosts;
  }
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = getReadClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;

    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return { ...DEFAULT_SITE_SETTINGS, ...data };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublicTestimonials(): Promise<TestimonialRecord[]> {
  try {
    const supabase = getReadClient();
    if (!supabase) return DEFAULT_TESTIMONIALS;

    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_TESTIMONIALS;
    return data as TestimonialRecord[];
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}
