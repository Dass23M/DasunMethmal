-- ============================================================================
-- DASUN METHMAL PORTFOLIO — INDUSTRY-STANDARD SUPABASE SCHEMA & RLS POLICIES
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Helper function: verify authenticated Admin role
-- Grants admin access when JWT app_metadata.role = 'admin'
-- (Set via Supabase Dashboard -> Authentication -> Users -> Edit User -> raw_app_meta_data: {"role":"admin"}
--  OR via the admin SQL helper below)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- 3. Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- TABLE 1: PROJECTS / WORKS CMS
-- ============================================================================
create table if not exists public.projects (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  category_label text not null default 'Web Development',
  categories text not null default 'web',
  role text not null default 'Full-Stack Developer',
  client text not null default '',
  project_date text not null default '2025',
  visit_url text not null default '',
  github_url text not null default '',
  cover_image text not null default '/images/cover_bg_2.png',
  gallery_images text[] not null default '{}',
  tech_stack text[] not null default '{}',
  description1 text not null default '',
  description2 text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  my_contributions text[] not null default '{}',
  key_features text[] not null default '{}',
  featured boolean not null default true,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (published = true or public.is_admin());

drop policy if exists "Admin full write on projects" on public.projects;
create policy "Admin full write on projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- TABLE 2: BLOG / JOURNAL POSTS
-- ============================================================================
create table if not exists public.blog_posts (
  slug text primary key,
  title text not null,
  description text not null default '',
  content text not null default '',
  author text not null default 'Dasun Methmal',
  published_date text not null default '2025',
  read_time text not null default '4 min read',
  category_label text not null default 'Design & Engineering',
  cover_image text not null default '/images/cover_bg_2.png',
  hero_image text not null default '/images/cover_bg_2.png',
  tools text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

alter table public.blog_posts enable row level security;

drop policy if exists "Public can read published blog posts" on public.blog_posts;
create policy "Public can read published blog posts"
  on public.blog_posts for select
  using (published = true or public.is_admin());

drop policy if exists "Admin full write on blog posts" on public.blog_posts;
create policy "Admin full write on blog posts"
  on public.blog_posts for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- TABLE 3: CONTACT MESSAGES INBOX (ADMIN-ONLY READ/UPDATE/DELETE)
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_address text not null default '',
  email_delivered boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_status_created
  on public.contact_messages (status, created_at desc);

drop trigger if exists contact_messages_set_updated_at on public.contact_messages;
create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

alter table public.contact_messages enable row level security;

drop policy if exists "Admin can manage contact messages" on public.contact_messages;
create policy "Admin can manage contact messages"
  on public.contact_messages for all
  using (public.is_admin())
  with check (public.is_admin());

-- Note: Public inserts happen exclusively server-side via /api/contact using SUPABASE_SERVICE_ROLE_KEY

-- ============================================================================
-- TABLE 4: SITE SETTINGS (SINGLETON ROW id = 1)
-- ============================================================================
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  available_for_projects boolean not null default true,
  availability_label text not null default 'OPEN FOR NEW PROJECTS',
  tagline text not null default 'LET''S CREATE SOMETHING REMARKABLE TOGETHER.',
  contact_email text not null default 'dasunmethmal23@gmail.com',
  phone text not null default '+94 70 3056 192',
  location text not null default 'COLOMBO, SRI LANKA · WORLDWIDE',
  github_url text not null default 'https://github.com/Dass23M',
  linkedin_url text not null default 'https://www.linkedin.com/in/dasun-methmal-607333230',
  instagram_url text not null default 'https://www.instagram.com/_dase23_',
  tiktok_url text not null default 'https://www.tiktok.com/@dcode33',
  facebook_url text not null default 'https://www.facebook.com/share/19NZDkGEqc',
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ============================================================================
-- TABLE 5: TESTIMONIALS
-- ============================================================================
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_tag text not null,
  position text not null,
  quote text not null,
  image text not null default '/images/person_man_1.jpg',
  pos_top text not null default '25%',
  pos_left text not null default '20%',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists testimonials_set_updated_at on public.testimonials;
create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

drop policy if exists "Public can read published testimonials" on public.testimonials;
create policy "Public can read published testimonials"
  on public.testimonials for select
  using (published = true or public.is_admin());

drop policy if exists "Admin full write on testimonials" on public.testimonials;
create policy "Admin full write on testimonials"
  on public.testimonials for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET: portfolio-media (Public Read, Admin-Only Upload/Delete)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin upload portfolio media" on storage.objects;
create policy "Admin upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin delete portfolio media" on storage.objects;
create policy "Admin delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- ============================================================================
-- EXPLICIT ROLE GRANTS (Required on Supabase projects created with
-- "Grant API access to new tables automatically" disabled)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant select on public.projects, public.blog_posts, public.site_settings, public.testimonials to anon, authenticated;
grant all on public.projects, public.blog_posts, public.contact_messages, public.site_settings, public.testimonials to service_role;
grant insert, update, delete on public.projects, public.blog_posts, public.contact_messages, public.site_settings, public.testimonials to authenticated;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ============================================================================
-- ONE-TIME ADMIN ROLE ASSIGNMENT (run AFTER creating your user in Auth -> Users)
-- Replace with your exact admin email and uncomment to run:
-- ============================================================================
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
-- where email = 'dasunmethmal23@gmail.com';
