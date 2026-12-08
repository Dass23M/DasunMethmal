import { redirect } from 'next/navigation';
import { getVerifiedAdminUser } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import BlogClient, { type BlogRow } from '@/components/admin/BlogClient';

export const dynamic = 'force-dynamic';

export default async function AdminBlogPage() {
  const user = await getVerifiedAdminUser();
  if (!user) redirect('/admin/login');

  const db = createSupabaseAdminClient();
  let posts: BlogRow[] = [];
  let unreadCount = 0;

  if (db) {
    const [blogRes, msgRes] = await Promise.all([
      db
        .from('blog_posts')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      db
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'unread'),
    ]);
    posts = (blogRes.data || []) as BlogRow[];
    unreadCount = msgRes.count || 0;
  }

  return (
    <BlogClient
      adminEmail={user.email || 'admin'}
      unreadCount={unreadCount}
      initialPosts={posts}
    />
  );
}
